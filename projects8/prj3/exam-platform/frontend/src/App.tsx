import { useEffect, useState } from "react";

function App() {
  // message is shown on screen; setMessage changes it
  const [message, setMessage] = useState("Checking backend...");

  // runs after the page first appears
  useEffect(() => {
    fetch("http://localhost:8000/api/health")      // call the API
      .then((res) => res.json())                   // read the JSON reply
      .then((data) => setMessage(`Backend status: ${data.status}`))
      .catch(() => setMessage("Cannot reach the backend"));
  }, []);                                          // [] = only on first load

  return (
    <main>
      <h1>JEE & EAMCET Mock Exams</h1>
      <p>{message}</p>
    </main>
  );
}

export default App;