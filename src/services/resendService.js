import { template } from "../templates";

const API_URL = "http://localhost:8080/api/correos/enviar";

export async function enviarPostulacion({
  destinatario = "paz.oyarzun.000@gmail.com",
  asunto = "Confirmación de postulación - AquaChile",
  html = template,
} = {}) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        destinatario,
        asunto,
        html,
      }),
    });

    const texto = await response.text();
    let parsed;
    try {
      parsed = JSON.parse(texto);
    } catch {
      parsed = texto;
    }

    if (!response.ok) {
      return {
        error: {
          message: typeof parsed === "string" ? parsed : JSON.stringify(parsed),
        },
      };
    }

    return { data: parsed };
  } catch (err) {
    return {
      error: {
        message: err.message || "Error al conectar con el backend",
      },
    };
  }
}