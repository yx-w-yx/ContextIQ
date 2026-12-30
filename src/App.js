import React, { useState } from "react";
import PdfUploader from "./components/PdfUploader";
import ChatComponent from "./components/ChatComponent";
import RenderQA from "./components/RenderQA";
import { Layout, Typography } from "antd";

const chatComponentStyle = {
  width: "100%",
  flexShrink: 0,
  padding: "20px 0",
  borderTop: "1px solid #f0f0f0",
  backgroundColor: "white",
};

const pdfUploaderStyle = {
  paddingTop: "24px",
  paddingBottom: "24px",
  flexShrink: 0,
};

const renderQAStyle = {
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  paddingBottom: "24px",
};

const App = () => {
  const [conversation, setConversation] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const { Header, Content } = Layout;
  const { Title } = Typography;

  // Add the question immediately and return its ID.
  const addQuestion = (question) => {
    const id = crypto.randomUUID();

    setConversation((prev) => [
      ...prev,
      {
        id,
        question,
        answer: null,
        error: null,
        pending: true,
      },
    ]);

    return id;
  };

  // Update the matching question when the request finishes.
  const updateAnswer = (id, answer, error = null) => {
    setConversation((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, answer, error, pending: false }
          : item,
      ),
    );
  };

  return (
    <Layout
      style={{
        height: "100vh",
        overflow: "hidden",
        backgroundColor: "white",
      }}
    >
      <Header
        style={{
          display: "flex",
          alignItems: "center",
          flexShrink: 0,
        }}
      >
        <Title style={{ color: "white", margin: 0 }}>
          ContextIQ
        </Title>
      </Header>

      <Content
        style={{
          width: "80%",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
        }}
      >
        <div style={pdfUploaderStyle}>
          <PdfUploader />
        </div>

        <div style={renderQAStyle}>
          <RenderQA conversation={conversation} />
        </div>

        <div style={chatComponentStyle}>
          <ChatComponent
            addQuestion={addQuestion}
            updateAnswer={updateAnswer}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
          />
        </div>
      </Content>
    </Layout>
  );
};

export default App;