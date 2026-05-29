import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";


const socket = io("http://localhost:3002");

type DrawData = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  size: number;
};

function App() {
  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const lastX = useRef<number>(0);

  const lastY = useRef<number>(0);

  const [isDrawing, setIsDrawing] =
    useState<boolean>(false);

  const [color, setColor] =
    useState<string>("#000000");

  const [brushSize, setBrushSize] =
    useState<number>(5);

  // DRAW LINE FUNCTION
  const drawLine = ({
    x1,
    y1,
    x2,
    y2,
    color,
    size,
  }: DrawData) => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    ctx.strokeStyle = color;

    ctx.lineWidth = size;

    ctx.lineCap = "round";

    ctx.beginPath();

    ctx.moveTo(x1, y1);

    ctx.lineTo(x2, y2);

    ctx.stroke();
  };

  // START DRAWING
  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement>
  ) => {
    setIsDrawing(true);

    lastX.current = e.nativeEvent.offsetX;

    lastY.current = e.nativeEvent.offsetY;
  };

  // STOP DRAWING
  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // DRAW FUNCTION
  const draw = (
    e: React.MouseEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;

    const x = e.nativeEvent.offsetX;

    const y = e.nativeEvent.offsetY;

    const drawData: DrawData = {
      x1: lastX.current,
      y1: lastY.current,
      x2: x,
      y2: y,
      color,
      size: brushSize,
    };

    drawLine(drawData);

    socket.emit("draw", drawData);

    lastX.current = x;

    lastY.current = y;
  };

  // SOCKET LISTENERS
  useEffect(() => {
    socket.on(
      "receive_draw",
      (data: DrawData) => {
        drawLine(data);
      }
    );

    socket.on("clear_canvas", () => {
      const canvas = canvasRef.current;

      if (!canvas) return;

      const ctx = canvas.getContext("2d");

      if (!ctx) return;

      ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );
    });

    return () => {
      socket.off("receive_draw");

      socket.off("clear_canvas");
    };
  }, []);

  // CLEAR BOARD
  const clearBoard = () => {
    socket.emit("clear_canvas");
  };

  return (
    <div style={styles.container}>
      <h1>Realtime Whiteboard</h1>

      {/* TOOLBAR */}
      <div style={styles.toolbar}>
        <input
          type="color"
          value={color}
          onChange={(e) =>
            setColor(e.target.value)
          }
        />

        <input
          type="range"
          min="1"
          max="20"
          value={brushSize}
          onChange={(e) =>
            setBrushSize(
              Number(e.target.value)
            )
          }
        />

        <button onClick={clearBoard}>
          Clear
        </button>
      </div>

      {/* CANVAS */}
      <canvas
        ref={canvasRef}
        width={900}
        height={500}
        style={styles.canvas}
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onMouseMove={draw}
      />
    </div>
  );
}

const styles: Record<
  string,
  React.CSSProperties
> = {
  container: {
    textAlign: "center",
    padding: "20px",
  },

  toolbar: {
    display: "flex",
    justifyContent: "center",
    gap: "15px",
    marginBottom: "20px",
  },

  canvas: {
    border: "3px solid black",
    background: "white",
    cursor: "crosshair",
  },
};

export default App;