import os
import pandas as pd
import plotly.graph_objects as go
from plotly.subplots import make_subplots

# Crear carpeta de salida
os.makedirs("public/dashboards", exist_ok=True)

# Cargar archivos
analisis = pd.read_csv("data/datos_clientes_riesgo.csv")
clientes = pd.read_csv("data/Clientes.csv")
train = pd.read_csv("data/sales_churn_train.csv")
coolers = pd.read_csv("data/Coolers.csv")
metricas = pd.read_csv("data/metricas_modelo.csv")

# Ajustes de columnas
if "prob_churn" not in analisis.columns and "churn_score" in analisis.columns:
    analisis["prob_churn"] = analisis["churn_score"]

if "volumen_ytd" not in analisis.columns:
    if "uni_boxes_sold_m" in analisis.columns:
        analisis["volumen_ytd"] = analisis["uni_boxes_sold_m"]
    else:
        analisis["volumen_ytd"] = 0

# ============================================================
# GRÁFICA 1 — Riesgo de Churn por Territorio
# ============================================================

riesgo_territorio = (
    analisis.groupby("territory_d")["prob_churn"]
    .mean()
    .reset_index()
    .rename(columns={"prob_churn": "riesgo_promedio"})
    .sort_values("riesgo_promedio", ascending=True)
)

fig1 = go.Figure(go.Bar(
    x=riesgo_territorio["riesgo_promedio"],
    y=riesgo_territorio["territory_d"],
    orientation="h",
    marker=dict(
        color=riesgo_territorio["riesgo_promedio"],
        colorscale=[[0, "#2A9D8F"], [0.5, "#F4A261"], [1, "#E63946"]],
        showscale=True,
        colorbar=dict(title="Riesgo Promedio")
    ),
    text=riesgo_territorio["riesgo_promedio"].apply(lambda x: f"{x:.1%}"),
    textposition="outside"
))

fig1.update_layout(
    title="Riesgo de Churn por Territorio",
    xaxis_title="Probabilidad Promedio de Churn",
    yaxis_title="Territorio",
    xaxis=dict(tickformat=".0%"),
    height=650,
    paper_bgcolor="#F8F9FA",
    plot_bgcolor="#F0F4F8",
    margin=dict(l=120, r=40, t=80, b=60)
)

fig1.write_html(
    "public/dashboards/riesgo_territorio.html",
    include_plotlyjs="cdn",
    full_html=True
)

# ============================================================
# GRÁFICA 2 — Coolers vs Churn por Tipo de Cliente
# ============================================================

df = train.merge(coolers, on=["customer_id", "calmonth"], how="left")
df = df.merge(
    clientes[["customer_id", "rtm_customer_size_d"]],
    on="customer_id",
    how="left"
)

df["num_coolers"] = df["num_coolers"].fillna(0)

df["coolers_cat"] = pd.cut(
    df["num_coolers"],
    bins=[-1, 0, 1, 2, 3, 5, 100],
    labels=["0", "1", "2", "3", "4-5", "6+"]
)

resumen = (
    df.groupby(["rtm_customer_size_d", "coolers_cat"], observed=True)["target"]
    .mean()
    .reset_index()
)

resumen.columns = ["tamano", "coolers", "churn_rate"]

orden = ["Mini", "Pequeño", "Mediano", "Grande", "Gigante"]
colores = {
    "Mini": "#E63946",
    "Pequeño": "#F4A261",
    "Mediano": "#E9C46A",
    "Grande": "#2A9D8F",
    "Gigante": "#457B9D"
}

fig2 = go.Figure()

for tamano in orden:
    data = resumen[resumen["tamano"] == tamano]

    if data.empty:
        continue

    fig2.add_trace(go.Scatter(
        x=data["coolers"],
        y=data["churn_rate"],
        name=tamano,
        mode="lines+markers",
        line=dict(color=colores[tamano], width=2),
        marker=dict(size=10),
        text=data["churn_rate"].apply(lambda x: f"{x:.2%}"),
        textposition="top center"
    ))

fig2.update_layout(
    title="Coolers vs Churn — por Tipo de Cliente",
    xaxis_title="Número de Coolers",
    yaxis_title="Tasa de Churn",
    yaxis=dict(tickformat=".1%"),
    height=500,
    paper_bgcolor="#F8F9FA",
    plot_bgcolor="white",
    legend_title="Tamaño de Cliente",
    margin=dict(l=70, r=40, t=80, b=60)
)

fig2.write_html(
    "public/dashboards/coolers_churn.html",
    include_plotlyjs="cdn",
    full_html=True
)

# ============================================================
# GRÁFICA 3 — Diagnóstico Territorial
# ============================================================

cuad = analisis.groupby("territory_d").agg(
    score_promedio=("prob_churn", "mean"),
    volumen_promedio=("volumen_ytd", "mean"),
    total_clientes=("customer_id", "count")
).reset_index()

corte_x = cuad["score_promedio"].mean()
corte_y = cuad["volumen_promedio"].mean()

def cuadrante(row):
    if row["score_promedio"] >= corte_x and row["volumen_promedio"] >= corte_y:
        return ("Zona Crítica", "#E63946")
    elif row["score_promedio"] < corte_x and row["volumen_promedio"] >= corte_y:
        return ("Clientes Valiosos", "#2A9D8F")
    elif row["score_promedio"] >= corte_x and row["volumen_promedio"] < corte_y:
        return ("Monitoreo", "#F4A261")
    else:
        return ("Base Estable", "#457B9D")

cuad[["cuadrante", "color"]] = cuad.apply(
    lambda r: pd.Series(cuadrante(r)),
    axis=1
)

cuad["abrev"] = cuad["territory_d"].astype(str).str[:3].str.upper()

fig3 = go.Figure()

for nombre, grupo in cuad.groupby("cuadrante"):
    fig3.add_trace(go.Scatter(
        x=grupo["score_promedio"],
        y=grupo["volumen_promedio"],
        mode="markers+text",
        name=nombre,
        text=grupo["abrev"],
        textposition="middle center",
        textfont=dict(color="white", size=10, family="Arial Black"),
        marker=dict(
            size=grupo["total_clientes"] / grupo["total_clientes"].max() * 40 + 20,
            color=grupo["color"],
            line=dict(color="white", width=1.5)
        ),
        customdata=grupo[[
            "territory_d",
            "total_clientes",
            "score_promedio",
            "volumen_promedio"
        ]].values,
        hovertemplate=(
            "<b>%{customdata[0]}</b><br>"
            "Clientes: %{customdata[1]:,}<br>"
            "Score churn: %{customdata[2]:.1%}<br>"
            "Volumen prom: %{customdata[3]:,.0f} cajas<br>"
            "<extra></extra>"
        )
    ))

fig3.add_vline(x=corte_x, line_dash="dash", line_color="gray", line_width=1)
fig3.add_hline(y=corte_y, line_dash="dash", line_color="gray", line_width=1)

fig3.update_layout(
    title="Diagnóstico Territorial — Riesgo vs Valor del Cliente",
    xaxis_title="Score Promedio de Churn",
    yaxis_title="Volumen YTD Promedio por Cliente",
    xaxis=dict(tickformat=".1%"),
    height=600,
    paper_bgcolor="#F8F9FA",
    plot_bgcolor="white",
    legend=dict(orientation="h", y=-0.15),
    margin=dict(l=70, r=40, t=80, b=100)
)

fig3.write_html(
    "public/dashboards/diagnostico_territorial.html",
    include_plotlyjs="cdn",
    full_html=True
)

# ============================================================
# GRÁFICA 4 — Resumen Ejecutivo KPI
# ============================================================

total_clientes = analisis["customer_id"].nunique()
en_riesgo_alto = (analisis["prob_churn"] >= 0.60).sum()
en_riesgo_medio = ((analisis["prob_churn"] >= 0.30) & (analisis["prob_churn"] < 0.60)).sum()
seguros = (analisis["prob_churn"] < 0.30).sum()

if "auc_roc" in metricas.columns:
    auc_final = metricas["auc_roc"].iloc[0]
elif "auc" in metricas.columns:
    auc_final = metricas["auc"].iloc[0]
else:
    auc_final = 0

fig4 = go.Figure(data=[go.Table(
    columnwidth=[2, 2, 2, 2, 2],
    header=dict(
        values=[
            "<b>👥 Clientes Evaluados</b>",
            "<b>🔴 Riesgo Alto (>60%)</b>",
            "<b>🟡 Riesgo Medio (30-60%)</b>",
            "<b>🟢 Clientes Seguros</b>",
            "<b>🏆 AUC-ROC</b>"
        ],
        fill_color=["#457B9D", "#E63946", "#F4A261", "#2A9D8F", "#457B9D"],
        font=dict(color="white", size=13),
        height=40,
        align="center"
    ),
    cells=dict(
        values=[
            [f"{total_clientes:,}"],
            [f"{en_riesgo_alto:,}  ({en_riesgo_alto / total_clientes:.1%})"],
            [f"{en_riesgo_medio:,}  ({en_riesgo_medio / total_clientes:.1%})"],
            [f"{seguros:,}  ({seguros / total_clientes:.1%})"],
            [f"{auc_final:.3f}"]
        ],
        fill_color="white",
        font=dict(size=16, color="#333"),
        height=50,
        align="center"
    )
)])

fig4.update_layout(
    title=dict(
        text="CHURN HUNTERS — Resumen Ejecutivo",
        font=dict(size=18)
    ),
    height=180,
    margin=dict(t=50, b=5, l=5, r=5),
    paper_bgcolor="#F8F9FA"
)

fig4.write_html(
    "public/dashboards/kpi_resumen.html",
    include_plotlyjs="cdn",
    full_html=True
)

# ============================================================
# GRÁFICA 5 — Segmentación por Tamaño y Subcanal
# ============================================================

riesgo_tamano = (
    analisis.groupby("rtm_customer_size_d")["prob_churn"]
    .mean()
    .reset_index()
    .rename(columns={"prob_churn": "riesgo"})
)

orden = ["Mini", "Pequeño", "Mediano", "Grande", "Gigante"]

riesgo_tamano["rtm_customer_size_d"] = pd.Categorical(
    riesgo_tamano["rtm_customer_size_d"],
    categories=orden,
    ordered=True
)

riesgo_tamano = riesgo_tamano.sort_values("rtm_customer_size_d")

riesgo_tamano["color"] = riesgo_tamano["riesgo"].apply(
    lambda x: "#E63946" if x > 0.10 else "#F4A261" if x > 0.03 else "#2A9D8F"
)

riesgo_subcanal = (
    analisis.groupby("comercial_subchannel_d")["prob_churn"]
    .mean()
    .reset_index()
    .rename(columns={"prob_churn": "riesgo"})
    .sort_values("riesgo", ascending=False)
)

riesgo_subcanal["color"] = riesgo_subcanal["riesgo"].apply(
    lambda x: "#E63946" if x > 0.05 else "#F4A261"
)

fig5 = make_subplots(
    rows=1,
    cols=2,
    subplot_titles=(
        "Riesgo por Tamaño de Cliente",
        "Riesgo por Subcanal Comercial"
    )
)

fig5.add_trace(go.Bar(
    x=riesgo_tamano["rtm_customer_size_d"],
    y=riesgo_tamano["riesgo"],
    marker_color=riesgo_tamano["color"],
    text=riesgo_tamano["riesgo"].apply(lambda x: f"{x:.1%}"),
    textposition="outside"
), row=1, col=1)

fig5.add_trace(go.Bar(
    x=riesgo_subcanal["comercial_subchannel_d"],
    y=riesgo_subcanal["riesgo"],
    marker_color=riesgo_subcanal["color"],
    text=riesgo_subcanal["riesgo"].apply(lambda x: f"{x:.1%}"),
    textposition="outside"
), row=1, col=2)

fig5.update_layout(
    title="Segmentación de Riesgo",
    height=500,
    showlegend=False,
    paper_bgcolor="#F8F9FA",
    plot_bgcolor="#F0F4F8",
    margin=dict(l=50, r=40, t=90, b=100)
)

fig5.update_yaxes(tickformat=".0%")
fig5.update_xaxes(tickangle=-30, row=1, col=2)

fig5.write_html(
    "public/dashboards/segmentacion_riesgo.html",
    include_plotlyjs="cdn",
    full_html=True
)

# ============================================================
# GRÁFICA 6 — KPIs del modelo
# ============================================================

ROSA = "#E6398A"
GRIS = "#F8F9FA"

# Leer métricas del modelo
metricas = pd.read_csv("data/metricas_modelo.csv")

precision_v = metricas["precision"].iloc[0] if "precision" in metricas.columns else 0
recall_v = metricas["recall"].iloc[0] if "recall" in metricas.columns else 0
f1_v = metricas["f1_score"].iloc[0] if "f1_score" in metricas.columns else 0
auc_v = metricas["auc_roc"].iloc[0] if "auc_roc" in metricas.columns else 0
lift_10 = metricas["lift_top10"].iloc[0] if "lift_top10" in metricas.columns else 0
lift_20 = metricas["lift_top20"].iloc[0] if "lift_top20" in metricas.columns else 0

kpis_modelo = [
    ("PRECISION", f"{precision_v:.2f}"),
    ("RECALL", f"{recall_v:.2f}"),
    ("F1-SCORE", f"{f1_v:.2f}"),
    ("AUC", f"{auc_v:.2f}"),
    ("LIFT TOP 10%", f"{lift_10:.2f}x"),
    ("LIFT TOP 20%", f"{lift_20:.2f}x"),
]

fig_model_kpi = go.Figure(data=[go.Table(
    columnwidth=[120] * 6,
    header=dict(
        values=[f"<b>{k[0]}</b>" for k in kpis_modelo],
        fill_color="white",
        font=dict(size=12, color="#555555"),
        align="center",
        height=38
    ),
    cells=dict(
        values=[[k[1]] for k in kpis_modelo],
        fill_color="white",
        font=dict(size=38, color=ROSA, family="Arial Black"),
        align="center",
        height=76
    )
)])

fig_model_kpi.update_layout(
    title="Métricas del modelo",
    height=180,
    paper_bgcolor=GRIS,
    margin=dict(t=50, b=5, l=10, r=10)
)

fig_model_kpi.write_html(
    "public/dashboards/metricas_modelo_kpi.html",
    include_plotlyjs="cdn",
    full_html=True
)

# ============================================================
# GRÁFICA 7 — Lift por decil
# ============================================================

# Intenta leer deciles. Si no tienes archivo, crea ejemplo desde datos
try:
    df_deciles = pd.read_csv("data/deciles.csv")
except FileNotFoundError:
    temp = analisis.copy()
    temp["decile"] = pd.qcut(
        temp["prob_churn"],
        q=10,
        labels=False,
        duplicates="drop"
    ) + 1

    df_deciles = (
        temp.groupby("decile")
        .agg(churn_rate=("target", "mean"))
        .reset_index()
    )

    base_rate = temp["target"].mean()
    df_deciles["lift"] = df_deciles["churn_rate"] / base_rate

# Ajustar nombres si vienen diferentes
if "lift" not in df_deciles.columns:
    if "lift_top" in df_deciles.columns:
        df_deciles["lift"] = df_deciles["lift_top"]
    else:
        df_deciles["lift"] = 0

if "decile" not in df_deciles.columns:
    if "decil" in df_deciles.columns:
        df_deciles["decile"] = df_deciles["decil"]

df_deciles = df_deciles.sort_values("decile")

fig_lift = go.Figure(go.Bar(
    x=df_deciles["decile"],
    y=df_deciles["lift"],
    marker_color=ROSA,
    text=df_deciles["lift"].apply(lambda x: f"{x:.1f}x"),
    textposition="outside"
))

fig_lift.add_hline(
    y=1.0,
    line_dash="dash",
    line_color="gray",
    opacity=0.5,
    annotation_text="Modelo al azar"
)

fig_lift.update_layout(
    title="Lift por decil de riesgo",
    xaxis=dict(
        tickmode="array",
        tickvals=list(range(1, 11)),
        ticktext=[f"D{i}" for i in range(1, 11)]
    ),
    yaxis_title="Lift",
    height=380,
    plot_bgcolor="white",
    paper_bgcolor="white",
    margin=dict(t=70, b=60, l=60, r=30)
)

fig_lift.write_html(
    "public/dashboards/lift_deciles.html",
    include_plotlyjs="cdn",
    full_html=True
)

# ============================================================
# GRÁFICA 8 — Tabla de territorios priorizados
# ============================================================

ROSA = "#E6398A"

# Asegurar que exista volumen_ytd_en_riesgo
if "volumen_ytd_en_riesgo" not in analisis.columns:
    if "volumen_ytd" in analisis.columns:
        analisis["volumen_ytd_en_riesgo"] = analisis["volumen_ytd"] * analisis["prob_churn"]
    else:
        analisis["volumen_ytd_en_riesgo"] = 0

x_ref = analisis.groupby("territory_d")["volumen_ytd_en_riesgo"].sum().mean()

y_ref = (
    analisis.groupby("territory_d")
    .apply(lambda g: (g["prob_churn"] >= 0.6).mean())
    .mean()
)

tabla = (
    analisis.groupby("territory_d")
    .agg(
        clientes_total=("customer_id", "count"),
        clientes_alto_riesgo=("prob_churn", lambda x: (x >= 0.6).sum()),
        pct_alto_riesgo=("prob_churn", lambda x: (x >= 0.6).mean()),
        volumen_ytd_en_riesgo=("volumen_ytd_en_riesgo", "sum"),
    )
    .reset_index()
    .sort_values("volumen_ytd_en_riesgo", ascending=False)
)

def cuadrante_tabla(row):
    x = row["volumen_ytd_en_riesgo"]
    y = row["pct_alto_riesgo"]

    if x >= x_ref and y >= y_ref:
        return "Prioridad crítica"
    if x >= x_ref and y < y_ref:
        return "Cuidar clientes clave"
    if x < x_ref and y >= y_ref:
        return "Campaña preventiva"
    return "Monitoreo"

def accion_tabla(c):
    return {
        "Prioridad crítica": "Visita comercial prioritaria",
        "Cuidar clientes clave": "Retención y seguimiento a clientes clave",
        "Campaña preventiva": "Campaña preventiva de retención",
        "Monitoreo": "Monitoreo continuo",
    }[c]

tabla["cuadrante"] = tabla.apply(cuadrante_tabla, axis=1)
tabla["accion_sugerida"] = tabla["cuadrante"].apply(accion_tabla)

fig_tabla = go.Figure(data=[go.Table(
    header=dict(
        values=[
            "<b>TERRITORY_D</b>",
            "<b>CLIENTES TOTAL</b>",
            "<b>ALTO RIESGO</b>",
            "<b>% ALTO RIESGO</b>",
            "<b>VOL YTD EN RIESGO</b>",
            "<b>CUADRANTE</b>",
            "<b>ACCIÓN SUGERIDA</b>",
        ],
        fill_color=ROSA,
        font=dict(color="white", size=11),
        align="center",
        height=36,
    ),
    cells=dict(
        values=[
            tabla["territory_d"],
            tabla["clientes_total"].apply(lambda x: f"{x:,}"),
            tabla["clientes_alto_riesgo"].apply(lambda x: f"{x:,}"),
            tabla["pct_alto_riesgo"].apply(lambda x: f"{x * 100:.2f}%"),
            tabla["volumen_ytd_en_riesgo"].apply(lambda x: f"{x:,.0f}"),
            tabla["cuadrante"],
            tabla["accion_sugerida"],
        ],
        fill_color=[
            ["#f9f9f9" if i % 2 == 0 else "white" for i in range(len(tabla))]
        ] * 7,
        font=dict(size=11, color="#1f2937"),
        align="left",
        height=30,
    )
)])

fig_tabla.update_layout(
    title="Top territorios a atender — Estados priorizados para acción comercial",
    height=600,
    paper_bgcolor="white",
    margin=dict(t=50, b=10, l=10, r=10),
)

fig_tabla.write_html(
    "public/dashboards/territorios_priorizados.html",
    include_plotlyjs="cdn",
    full_html=True,
)

print("- territorios_priorizados.html")
print("- metricas_modelo_kpi.html")
print("- lift_deciles.html")
print("✅ Gráficas creadas en public/dashboards/")
print("- riesgo_territorio.html")
print("- coolers_churn.html")
print("- diagnostico_territorial.html")
print("- kpi_resumen.html")
print("- segmentacion_riesgo.html")