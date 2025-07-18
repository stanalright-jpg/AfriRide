import { useState } from "react";

function TestApp() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <h1>Test App - Count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}

export default TestApp;