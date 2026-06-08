import {
  useEffect,
  useRef,
  useState,
} from "react";

import { io } from "socket.io-client";

const socket = io("http://localhost:3001");

type Message = {
  username: string;
  text: string;
  time: string;
};

function App() {
  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const [username, setUsername] =
    useState("");

  const [room, setRoom] =
    useState("");

  const [joined, setJoined] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messages, setMessages] =
    useState<Message[]>([]);

  const [typing, setTyping] =
    useState(false);

  const [isDrawing, setIsDrawing] =
    useState(false);

  const lastX = useRef(0);
  const lastY = useRef(0);

  const joinRoom = () => {
    if (!room || !username) return;

    socket.emit("join_room", room);

    setJoined(true);
  };

  const drawLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ) => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    ctx.beginPath();

    ctx.moveTo(x1, y1);

    ctx.lineTo(x2, y2);

    ctx.stroke();

    ctx.lineWidth = 3;
  };

  const startDraw = (
    e: React.MouseEvent<HTMLCanvasElement>
  ) => {
    setIsDrawing(true);

    lastX.current =
      e.nativeEvent.offsetX;

    lastY.current =
      e.nativeEvent.offsetY;
  };

  const stopDraw = () => {
    setIsDrawing(false);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;

    const x =
      e.nativeEvent.offsetX;

    const y =
      e.nativeEvent.offsetY;

    drawLine(
      lastX.current,
      lastY.current,
      x,
      y
    );

    socket.emit("draw", {
      room,
      x1: lastX.current,
      y1: lastY.current,
      x2: x,
      y2: y,
    });

    lastX.current = x;

    lastY.current = y;
  };

  const sendMessage = () => {
  console.log("Send button clicked");

  if (!message) return;

  const msg = {
    username,
    text: message,
    time: new Date().toLocaleTimeString(),
    room,
  };

  console.log("Sending:", msg);

  socket.emit("send_message", msg);

  setMessages((prev) => [...prev, msg]);

  setMessage("");
};
  useEffect(() => {
    socket.on(
      "receive_message",
      (data) => {
        setMessages((prev) => [
          ...prev,
          data,
        ]);
      }
    );

    socket.on(
      "receive_draw",
      (data) => {
        drawLine(
          data.x1,
          data.y1,
          data.x2,
          data.y2
        );
      }
    );

    socket.on("user_typing", () => {
      setTyping(true);
    });

    socket.on(
      "user_stop_typing",
      () => {
        setTyping(false);
      }
    );

    socket.on("clear_canvas", () => {
      const canvas =
        canvasRef.current;

      if (!canvas) return;

      const ctx =
        canvas.getContext("2d");

      if (!ctx) return;
       ctx.fillStyle = "white";
       ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );
    });

    return () => {
      socket.off(
        "receive_message"
      );

      socket.off("receive_draw");

      socket.off("user_typing");

      socket.off(
        "user_stop_typing"
      );

      socket.off("clear_canvas");
    };
  }, []);

  if (!joined) {
    return (
      <div style={{ padding: 40 }}>
        <h2>
          Join Whiteboard Room
        </h2>

        <input
          placeholder="Username"
          value={username}
          onChange={(e) =>
            setUsername(
              e.target.value
            )
          }
        />

        <br />
        <br />

        <input
          placeholder="Room ID"
          value={room}
          onChange={(e) =>
            setRoom(
              e.target.value
            )
          }
        />

        <br />
        <br />

        <button
          onClick={joinRoom}
        >
          Join Room
        </button>
      </div>
    );
  }

  return (
//     <div
//       className="container">
  
//       <div className="board-section">
      
//         <h2>
//           Whiteboard - Room {room}
//         </h2>

//         <button
//           onClick={() =>
//             socket.emit(
//               "clear_canvas",
//               room
//             )
//           }
//         >
//           Clear Board
//         </button>

//         <canvas
//   className="whiteboard"
//   ref={canvasRef}
//   width={900}
//   height={600}
//   style={styles.canvas}
//   onMouseDown={startDraw}
//   onMouseUp={stopDraw}
//   onMouseLeave={stopDraw}
//   onMouseMove={draw}
// />
//       </div>

//      <div className="chat-section">
//         <h2>Chat</h2>

//         <div
//           style={{
//             height: 500,
//             overflowY: "auto",
//             border:
//               "1px solid #ddd",
//             padding: 10,
//           }}
//         >
//           {messages.map(
//             (msg, index) => (
//               <div
//                 key={index}
//                 style={{
//                   marginBottom: 10,
//                 }}
//               >
//                 <strong>
//                   {
//                     msg.username
//                   }
//                 </strong>

//                 <p>{msg.text}</p>

//                 <small>
//                   {msg.time}
//                 </small>
//               </div>
//             )
//           )}
//         </div>

//         {typing && (
//           <p>
//             Someone is typing...
//           </p>
//         )}

//         <input
//           style={{
//             width: "100%",
//             marginTop: 10,
//           }}
//           value={message}
//           onChange={(e) => {
//             setMessage(
//               e.target.value
//             );

//             socket.emit(
//               "typing",
//               room
//             );

//             setTimeout(() => {
//               socket.emit(
//                 "stop_typing",
//                 room
//               );
//             }, 1000);
//           }}
//         />

//         <button
//           onClick={
//             sendMessage
//           }
//         >
//           Send
//         </button>
//       </div>
//     </div>
    
  <div className="app-container">
    <div className="board-section">
      <h2>Whiteboard - Room {room}</h2>
      <button onClick={() => socket.emit("clear_canvas", room)}>
        Clear Board
      </button>
      <canvas
        className="whiteboard"
        ref={canvasRef}
        width={900}        // logical width (resolution)
        height={600}       // logical height
        style={{ width: '100%', height: 'auto' }}  // scale to container
        onMouseDown={startDraw}
        onMouseUp={stopDraw}
        onMouseLeave={stopDraw}
        onMouseMove={draw}
      />
    </div>

    <div className="chat-section">
      <h2>Chat</h2>
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} style={{ marginBottom: 10 }}>
            <strong>{msg.username}</strong>
            <p>{msg.text}</p>
            <small>{msg.time}</small>
          </div>
        ))}
      </div>
      {typing && <p>Someone is typing...</p>}
      <input
        style={{ width: "100%", marginTop: 10 }}
        value={message}
        onChange={(e) => {
          setMessage(e.target.value);
          socket.emit("typing", room);
          setTimeout(() => socket.emit("stop_typing", room), 1000);
        }}
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  </div>
);
  
}
const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexWrap: "wrap",
    minHeight: "100vh",
    width: "100%",
  },

  boardSection: {
    flex: "3 1 700px",
    padding: "20px",
    minWidth: "300px",
  },

  chatSection: {
    flex: "1 1 320px",
    borderLeft: "2px solid #ddd",
    padding: "20px",
    minWidth: "280px",
  },

  canvas: {
    width: "100%",
    maxWidth: "100%",
    height: "auto",
    border: "2px solid black",
    marginTop: "10px",
    background: "white",
    touchAction: "none",
  },
};
export default App;
