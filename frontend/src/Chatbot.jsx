import { useState } from "react";
import API from "./api";

function Chatbot({ prediction }) {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    const token = localStorage.getItem("access_token");

    if (!token) {
      setResponse("Please login first.");
      return;
    }

    try {
      setLoading(true);
      setResponse("");

      let question = message;

      if (prediction) {
        question = `
The user's latest skin disease prediction is:
Disease: ${prediction.disease}
Confidence: ${prediction.confidence}%

User's question:
${message}

Answer the user's question using the prediction information above.
Do not claim that the prediction is a confirmed medical diagnosis.
`;
      }

      const result = await API.post(
        "/chat/",
        {
          message: question,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResponse(result.data.response);
      setMessage("");
    } catch (error) {
      console.error(error);

      setResponse(
        error.response?.data?.detail ||
          "Sorry, something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      style={{
        background: "#191c22",
        padding: "30px",
        marginTop: "25px",
        borderRadius: "12px",
        border: "1px solid #292d35",
      }}
    >
      <h2>MedAI Assistant</h2>

      {prediction && (
        <p>
          Current prediction:{" "}
          <strong>
            {prediction.disease}
          </strong>{" "}
          ({prediction.confidence}%)
        </p>
      )}

      <p>
        Ask questions about your skin prediction.
      </p>

      <form onSubmit={sendMessage}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask MedAI something..."
          style={{
            width: "70%",
            padding: "12px",
            borderRadius: "6px",
            border: "1px solid #555",
            background: "#292d35",
            color: "#fff",
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            marginLeft: "10px",
            padding: "12px 20px",
            border: "none",
            borderRadius: "6px",
            background: "#4ade80",
            color: "#111",
            fontWeight: "bold",
          }}
        >
          {loading ? "Thinking..." : "Send"}
        </button>
      </form>

      {response && (
        <div
          style={{
            marginTop: "20px",
            padding: "20px",
            background: "#20242c",
            borderRadius: "8px",
          }}
        >
          <strong>MedAI:</strong>

          <p>{response}</p>
        </div>
      )}
    </section>
  );
}

export default Chatbot;