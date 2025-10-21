import subprocess
import sys
import os

# --- INSTRUCCIONES DE CONFIGURACIÓN ---
# Antes de ejecutar este script, necesitas configurar tus credenciales de StatsBomb
# como variables de entorno. La librería `statsbombpy` las detectará automáticamente.
#
# En tu terminal, ejecuta los siguientes comandos:
#
# export SB_USERNAME='tu_usuario@ejemplo.com'
# export SB_PASSWORD='tu_contraseña'
#
# Reemplaza 'tu_usuario@ejemplo.com' y 'tu_contraseña' con tus credenciales reales.
# ------------------------------------

# Intenta instalar statsbombpy si no está instalado
try:
    __import__("statsbombpy")
except ImportError:
    print("La librería statsbombpy no está instalada. Instalando...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "statsbombpy"])

from statsbombpy import sb
import pandas as pd

# Verifica si las credenciales están configuradas
if 'SB_USERNAME' not in os.environ or 'SB_PASSWORD' not in os.environ:
    print("Error: Las variables de entorno SB_USERNAME y SB_PASSWORD no están configuradas.")
    print("Por favor, sigue las instrucciones al principio del script para configurarlas.")
    sys.exit(1)

print("Obteniendo la lista de competiciones...")
# Obtiene todas las competiciones disponibles (usa las variables de entorno para la autenticación)
competitions = sb.competitions()

# Muestra las primeras 5 competiciones
print("Competiciones disponibles (primeras 5):")
print(competitions.head())
print("-" * 50)

# Elige una competición y temporada para explorar
# Usaremos la Liga MX 2023/2024, que sabemos que tiene datos
COMPETITION_ID = 73  # Liga MX
SEASON_ID = 281     # 2023/2024

print(f"Obteniendo partidos para la competición {COMPETITION_ID}, temporada {SEASON_ID}...")
matches = sb.matches(competition_id=COMPETITION_ID, season_id=SEASON_ID)

print("Partidos disponibles (primeros 5):")
print(matches.head())
print("-" * 50)

if not matches.empty:
    MATCH_ID = matches['match_id'].iloc[0]
    home_team = matches['home_team'].iloc[0]
    away_team = matches['away_team'].iloc[0]

    print(f"Obteniendo eventos para el partido: {home_team} vs {away_team} (ID: {MATCH_ID})...")
    events = sb.events(match_id=MATCH_ID, split=True)

    print("Tipos de eventos obtenidos:")
    print(list(events.keys()))
    print("-" * 50)

    if 'passes' in events:
        print("Ejemplo de eventos de pases (primeros 5):")
        print(events['passes'].head())
    else:
        print("No se encontraron eventos de pases para este partido.")

else:
    print(f"No se encontraron partidos para la competición {COMPETITION_ID} y temporada {SEASON_ID}.")

print("\nScript finalizado.")
