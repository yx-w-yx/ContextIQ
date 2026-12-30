import React from "react";
import { Spin } from "antd";

const RenderQA = ({ conversation }) => {
  return (
    <>
      {conversation.map((item) => (
        <div key={item.id} style={{ marginBottom: "24px" }}>
          {/* Show the user's question immediately. */}
          <div style={{ textAlign: "right", marginBottom: "12px" }}>
            <div
              style={{
                display: "inline-block",
                maxWidth: "75%",
                padding: "10px 14px",
                borderRadius: "10px",
                backgroundColor: "#1677ff",
                color: "white",
                textAlign: "left",
                whiteSpace: "pre-wrap",
              }}
            >
              {item.question}
            </div>
          </div>

          {/* Show a loading indicator while waiting for the answer. */}
          {item.pending && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Spin size="small" />
              <span>Thinking...</span>
            </div>
          )}

          {/* Show request errors. */}
          {item.error && (
            <div style={{ color: "#ff4d4f" }}>
              {item.error}
            </div>
          )}

          {/* Show the document answer when available. */}
          {item.answer?.ragAnswer && (
            <div style={{ marginBottom: "12px" }}>
              <div style={{ fontWeight: "bold", marginBottom: "6px" }}>
                RAG Answer (from document):
              </div>

              <div
                style={{
                  padding: "10px 14px",
                  backgroundColor: "#e6f7ff",
                  borderLeft: "4px solid #1890ff",
                  borderRadius: "8px",
                  whiteSpace: "pre-wrap",
                }}
              >
                {item.answer.ragAnswer}
              </div>
            </div>
          )}

          {/* Show the web answer only when available. */}
          {item.answer?.mcpAnswer && (
            <div style={{ marginBottom: "12px" }}>
              <div style={{ fontWeight: "bold", marginBottom: "6px" }}>
                MCP Answer (with web search):
              </div>

              <div
                style={{
                  padding: "10px 14px",
                  backgroundColor: "#f6ffed",
                  borderLeft: "4px solid #52c41a",
                  borderRadius: "8px",
                  whiteSpace: "pre-wrap",
                }}
              >
                {item.answer.mcpAnswer}
              </div>
            </div>
          )}

          {/* Keep web search errors separate from the document answer. */}
          {item.answer?.mcpError && (
            <div style={{ color: "#ff4d4f" }}>
              {item.answer.mcpError}
            </div>
          )}
        </div>
      ))}
    </>
  );
};

export default RenderQA;