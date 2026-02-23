
import { useState, useRef } from "react";

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [current, setCurrent] = useState(null);

  const audioRef = useRef(null);
  const contextRef = useRef(null);
  const bassRef = useRef(null);

  const searchMusic = async () => {
    if (!query) return;
    const res = await fetch(`/api/search?q=${query}`);
    const data = await res.json();
    setResults(data.data || []);
  };

  const playMusic = async (music) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(music.preview);
    audioRef.current = audio;

    const context = new (window.AudioContext || window.webkitAudioContext)();
    contextRef.current = context;

    await context.resume();

    const source = context.createMediaElementSource(audio);
    const bass = context.createBiquadFilter();

    bass.type = "lowshelf";
    bass.frequency.value = 200;
    bass.gain.value = 0;

    bassRef.current = bass;

    source.connect(bass);
    bass.connect(context.destination);

    setCurrent(music.id);
    audio.play();
  };

  const toggleBass = () => {
    if (!bassRef.current) return;
    bassRef.current.gain.value =
      bassRef.current.gain.value === 0 ? 15 : 0;
  };

  const copyLink = (link) => {
    navigator.clipboard.writeText(link);
    alert("Link copiado!");
  };

  return (
    <div className="container">
      <h1>Sua música favorita está no</h1>
      <h1 className="highlight">SILVEIRA MÚSICAS</h1>

      <div style={{ marginTop: "20px" }}>
        <input
          placeholder="Buscar música..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button onClick={searchMusic}>Buscar</button>
      </div>

      <div>
        {results.map((music) => (
          <div key={music.id} className="card">
            <img src={music.album.cover_medium} width="100" />
            <p><strong>{music.title}</strong></p>
            <p>{music.artist.name}</p>

            <button onClick={() => playMusic(music)}>Play</button>
            <button onClick={toggleBass}>Grave ON/OFF</button>
            <button onClick={() => copyLink(music.link)}>Copiar Link</button>
          </div>
        ))}
      </div>
    </div>
  );
}
