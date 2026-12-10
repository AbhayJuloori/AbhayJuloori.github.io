/** Target roles and skills, drawn from the résumé bank and the projects on this site. */
export const targetRoles = [
  "Data Scientist",
  "Machine Learning Engineer",
  "Data Engineer",
  "Analytics Engineer",
  "Data and BI Analyst",
] as const;

export const skillGroups = [
  { label: "Languages", items: "Python (pandas, NumPy, statsmodels), SQL, R, TypeScript, Rust" },
  {
    label: "Machine learning",
    items: "scikit-learn, XGBoost, LightGBM, PyTorch, SHAP, forecasting, survival analysis, anomaly detection, uplift modelling",
  },
  { label: "Data engineering", items: "Spark, Kafka, Iceberg, Airflow, dbt, Snowflake, Databricks, AWS (S3, Athena)" },
  { label: "Applied AI and serving", items: "LangChain, LangGraph, RAG, FastAPI, Streamlit, MLflow, Docker" },
  { label: "Analytics", items: "Power BI, Tableau, A/B testing, simulation (SimPy), optimization (Optuna)" },
] as const;

export const linkedinUrl = "https://www.linkedin.com/in/abhay-juloori";
