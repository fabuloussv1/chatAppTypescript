import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:3001");

interface MessageData {
  message: string;
  time: string;
}

function App() {
  const [message, setMessage] = useState<string>("");
  const [messageList, setMessageList] = useState<MessageData[]>([]);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  const sendMessage = () => {
    if (message !== "") {
      const messageData: MessageData = {
        message,
        time: new Date().toLocaleTimeString(),
      };

      socket.emit("send_message", messageData);

      setMessageList((list) => [...list, messageData]);

      setMessage("");
    }
  };

  useEffect(() => {
    socket.on("receive_message", (data: MessageData) => {
      setMessageList((list) => [...list, data]);
    });

    socket.on("user_typing", () => {
      setIsTyping(true);
    });

    socket.on("user_stop_typing", () => {
      setIsTyping(false);
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_typing");
      socket.off("user_stop_typing");
    };
  }, []);
return (
  <div style={styles.container}>
    <h2 style={styles.heading}>Realtime Chat</h2>

    <div style={styles.chatBox}>
      {messageList.map((msg, index) => (
        <div key={index} style={styles.message}>
          <p>{msg.message}</p>
          <small>{msg.time}</small>
        </div>
      ))}

      {isTyping && <p>Someone is typing...</p>}
    </div>

    <div style={styles.inputArea}>
      <input
        type="text"
        value={message}
        placeholder="Type message..."
        style={styles.input}
        onChange={(e) => {
          setMessage(e.target.value);

          socket.emit("typing");

          setTimeout(() => {
            socket.emit("stop_typing");
          }, 1000);
        }}
      />

      <button onClick={sendMessage} style={styles.button}>
        Send
      </button>
    </div>
  </div>
);
  // return (
  //   <div>
  //     <h2>Realtime Chat</h2>

  //     <div>
  //       {messageList.map((msg, index) => (
  //         <div key={index}>
  //           <p>{msg.message}</p>
  //           <small>{msg.time}</small>
  //         </div>
  //       ))}
  //     </div>

  //     {isTyping && <p>Someone is typing...</p>}

  //     <input
  //       type="text"
  //       value={message}
  //       onChange={(e) => {
  //         setMessage(e.target.value);

  //         socket.emit("typing");

  //         setTimeout(() => {
  //           socket.emit("stop_typing");
  //         }, 1000);
  //       }}
  //     />

  //     <button onClick={sendMessage}>Send</button>
  //   </div>
  // );
}
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    width: "400px",
    margin: "50px auto",
    padding: "20px",
    backgroundColor: "#1E1E2F",
    borderRadius: "15px",
    color: "white",
    fontFamily: "Arial",
  },

  heading: {
    textAlign: "center",
    marginBottom: "20px",
  },

  chatBox: {
    height: "400px",
    overflowY: "auto",
    backgroundColor: "#2A2A40",
    padding: "10px",
    borderRadius: "10px",
    marginBottom: "15px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  message: {
    backgroundColor: "#7B61FF",
    padding: "10px",
    borderRadius: "10px",
  },

  inputArea: {
    display: "flex",
    gap: "10px",
  },

  input: {
    flex: 1,
    padding: "10px",
    borderRadius: "10px",
    border: "none",
    outline: "none",
  },

  button: {
    padding: "10px 20px",
    border: "none",
    borderRadius: "10px",
    backgroundColor: "#9F7AEA",
    color: "white",
    cursor: "pointer",
  },
};
export default App;