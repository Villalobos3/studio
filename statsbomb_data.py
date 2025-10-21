import subprocess
import sys
import os
import json
import pandas as pd

def get_competitions():
    """
    Obtiene la lista de competiciones de StatsBomb.
    """
    # Asegúrate de que statsbombpy esté instalado
    try:
        from statsbombpy import sb
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "statsbombpy"])
        from statsbombpy import sb

    # Verifica las credenciales
    if 'SB_USERNAME' not in os.environ or 'SB_PASSWORD' not in os.environ:
        return {"error": "Las variables de entorno SB_USERNAME y SB_PASSWORD no están configuradas."}

    # Obtiene las competiciones
    competitions = sb.competitions()

    # Convierte el DataFrame a un formato de diccionario que se pueda serializar a JSON
    return competitions.to_dict(orient='records')

if __name__ == "__main__":
    # Si el script se ejecuta directamente, imprime los datos como JSON
    data = get_competitions()
    print(json.dumps(data, indent=4))
