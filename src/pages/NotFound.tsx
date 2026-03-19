import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "80vh",
        textAlign: "center",
        color: "#333",
      }}
    >
      <h1 style={{ fontSize: 72, marginBottom: 0 }}>404</h1>
      <h2 style={{ marginTop: 0, marginBottom: 16 }}>Página não encontrada</h2>
      <p style={{ marginBottom: 24 }}>
        A página que você procura não existe ou foi movida.
      </p>
      <Link
        to="/"
        style={{
          padding: "10px 24px",
          background: "#007bff",
          color: "#fff",
          borderRadius: 6,
          textDecoration: "none",
          fontWeight: 500,
          transition: "background 0.2s",
        }}
      >
        Voltar para o início
      </Link>
    </div>
  );
}
