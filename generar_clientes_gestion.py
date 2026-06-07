import os
import pandas as pd

os.makedirs("public/data", exist_ok=True)

df = pd.read_csv("data/datos_clientes_riesgo.csv", encoding="utf-8")

df.columns = df.columns.str.strip()

print("Columnas:", df.columns.tolist())
print("Filas:", len(df))

df["prob_churn"] = pd.to_numeric(df["prob_churn"], errors="coerce").fillna(0)
df["volumen_ytd"] = pd.to_numeric(df["volumen_ytd"], errors="coerce").fillna(0)

clientes_gestion = df.sort_values("prob_churn", ascending=False).head(100).copy()

clientes_gestion["estatus"] = "Pendiente"

clientes_gestion = clientes_gestion[
    [
        "customer_id",
        "territory_d",
        "nivel_riesgo",
        "prob_churn",
        "volumen_ytd",
        "rtm_customer_size_d",
        "comercial_subchannel_d",
        "estatus",
    ]
]

clientes_gestion.to_csv(
    "public/data/clientes_gestion.csv",
    index=False,
    encoding="utf-8"
)

print("✅ Archivo creado: public/data/clientes_gestion.csv")
print(clientes_gestion.head())