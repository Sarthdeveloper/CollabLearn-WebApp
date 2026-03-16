import React from "react";
import "./ChatRoom.css";
import { socket } from "../../api/socket.js";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router-dom";

const ChatRoom = () => {
  const [messages, setMessages] = React.useState([]);
  const [users, setUsers] = React.useState([]);
  const [aiQuestion, setAiQuestion] = React.useState("");
  const [aiAnswer, setAiAnswer] = React.useState("");
  const navigate = useNavigate();

  const chatRef = React.useRef(null);
  const askAI = async () => {
    if (!aiQuestion.trim()) return;

    const res = await fetch("http://localhost:3000/ask-ai", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        question: aiQuestion,
      }),
    });

    const data = await res.json();

    setAiAnswer(data.answer);
  };

  /* ===============================
     Receive messages
  =============================== */
  React.useEffect(() => {
    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });
  }, []);

  React.useEffect(() => {
    const handleMessage = (msg) => {
      console.log("MESSAGE RECEIVED:", msg);
      setMessages((prev) => [...prev, msg]);
    };

    socket.on("chat message", handleMessage);

    return () => socket.off("chat message", handleMessage);
  }, []);

  React.useEffect(() => {
    socket.on("load messages", (msgs) => {
      setMessages(msgs);
    });
  }, []);
  React.useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }
  }, []);

  /* ===============================
     Send username when joining
  =============================== */

  const username = localStorage.getItem("username");

  React.useEffect(() => {
    if (username) {
      socket.emit("user joined", username);
    }
  }, [username]);

  /* ===============================
     Receive online users
  =============================== */

  React.useEffect(() => {
  const handleUsers = (users) => {
    setUsers(users);
  };

  socket.on("users", handleUsers);

  return () => socket.off("users", handleUsers);
}, []);

  /* ===============================
     Auto scroll to latest message
  =============================== */

  React.useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  /* ===============================
     Send message
  =============================== */

  const handleSubmit = (e) => {
    e.preventDefault();

    const message = e.target.elements[0].value;

    if (!message.trim()) return;

    socket.emit("chat message", {
      text: message,
    });
    e.target.elements[0].value = "";
  };

  const handleLogout = async () => {
    await fetch("http://localhost:3000/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    socket.disconnect();

    navigate("/login");
  };

  return (
    <div className="chat-room">
      {/* ================= LEFT PANEL ================= */}

      <div className="left">
        <div className="app-name">CollabLearn Chat Room</div>

        <div className="all-users">
          {users.map((user) => (
            <div key={user.id} className="online-user">
              {user.name}

              <p className="online-indicator">
                🟢 <span>online</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ================= CHAT PANEL ================= */}

      <div className="middle">
        <div className="chat-section">
          <p>Collab and Chat </p>
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
        <div className="chat-area-container">
          <div className="chat-area" ref={chatRef}>
            {messages.map((msg, index) => {
              const isMine = msg.senderId === socket.id;

              return (
                <div
                  key={index}
                  className={
                    isMine ? "message my-message" : "message other-message"
                  }
                >
                  {/* Show name only for other users */}
                  {!isMine && (
                    <div className="message-header">
                      <span>{msg.name}</span>
                    </div>
                  )}
                  <div className="message-text">{msg.text}</div>
                  <span className="time">
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </span>
                </div>
              );
            })}
          </div>

          {/* ================= INPUT ================= */}

          <div className="input-container">
            <form onSubmit={handleSubmit}>
              <input type="text" placeholder="Type a message..." />

              <button type="submit">Send</button>
            </form>
          </div>
        </div>
      </div>

      {/* ================= AI PANEL ================= */}

      <div className="right">
        <div className="ai-section">Ask AI</div>

        <div className="ai-container">
          <textarea
            placeholder="Ask AI anything..."
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
          />

          <button onClick={askAI}>Ask AI</button>

          <div className="ai-response">
            <ReactMarkdown>{aiAnswer}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
