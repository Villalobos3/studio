"use server";

import { spawn } from 'child_process';

// Define una interfaz para la estructura de datos de las competiciones
interface Competition {
  competition_id: number;
  season_id: number;
  country_name: string;
  competition_name: string;
  competition_gender: string;
  season_name: string;
  match_updated: string;
  match_available: string;
}

export async function getStatsbombCompetitions(): Promise<Competition[]> {
  // Asegúrate de que las credenciales están disponibles en el entorno del servidor
  if (!process.env.SB_USERNAME || !process.env.SB_PASSWORD) {
    console.error("Error: Las variables de entorno SB_USERNAME y SB_PASSWORD no están configuradas en el servidor de Next.js.");
    return [];
  }

  return new Promise((resolve, reject) => {
    // Llama al script de Python, asegurándote de usar 'python3' o el ejecutable correcto.
    // Pasa las variables de entorno al proceso hijo.
    const pythonProcess = spawn('python3', ['statsbomb_data.py'], {
      env: {
        ...process.env,
        SB_USERNAME: process.env.SB_USERNAME,
        SB_PASSWORD: process.env.SB_PASSWORD,
      },
    });

    let data = '';
    pythonProcess.stdout.on('data', (chunk) => {
      data += chunk.toString();
    });

    let error = '';
    pythonProcess.stderr.on('data', (chunk) => {
      error += chunk.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        console.error(`El script de Python finalizó con el código ${code}: ${error}`);
        reject(new Error(`El script de Python falló: ${error}`));
        return;
      }
      try {
        const competitions: Competition[] = JSON.parse(data);
        resolve(competitions);
      } catch (e) {
        console.error("Error al parsear la salida JSON del script de Python:", e);
        reject(e);
      }
    });
  });
}
