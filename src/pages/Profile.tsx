import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

interface UserStats {
  totalGames: number;
  totalScore: number;
  averageScore: number;
}

interface GameSession {
  id: string;
  movieTitle: string;
  userRating: number;
  actualRating: number;
  score: number;
  createdAt: string;
}

const Profile: React.FC = () => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [history, setHistory] = useState<GameSession[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [historyPage, setHistoryPage] = useState(1);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const client = axios.create({
    baseURL: API_URL,
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [statsRes, historyRes] = await Promise.all([
          client.get("/user/stats"),
          client.get("/game/history", { params: { page: historyPage } }),
        ]);
        setStats(statsRes.data);
        setHistory(historyRes.data.games);
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : "Errore nel caricamento";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [historyPage, client]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccessMessage("");

    try {
      await client.put("/user/profile", {
        username,
        bio,
        avatar,
      });
      setSuccessMessage("Profilo aggiornato con successo!");
      setIsEditing(false);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Errore nel salvataggio";
      setError(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-2xl text-gray-700 dark:text-gray-300">
          Caricamento profilo...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="container mx-auto max-w-4xl">
        {error && (
          <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-4 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 rounded-lg">
            {successMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Profilo */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
              Profilo
            </h2>

            {!isEditing ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Username
                  </p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {user?.username}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Email
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    {user?.email}
                  </p>
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-bold transition"
                >
                  Modifica Profilo
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bio
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Descrivi te stesso..."
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Avatar (Emoji)
                  </label>
                  <input
                    type="text"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    maxLength={2}
                    placeholder="😎"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-2xl"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg font-bold transition"
                  >
                    {isSaving ? "Salvataggio..." : "Salva"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded-lg font-bold transition"
                  >
                    Annulla
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Statistiche */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
              Statistiche
            </h2>

            {stats && (
              <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Partite Totali
                  </p>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                    {stats.totalGames}
                  </p>
                </div>

                <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Punteggio Totale
                  </p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    {stats.totalScore}
                  </p>
                </div>

                <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Voto Medio
                  </p>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                    {stats.averageScore.toFixed(2)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* History */}
        <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
            Cronologia Partite
          </h2>

          {history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="px-4 py-2 text-left text-gray-900 dark:text-white font-bold">
                      Film
                    </th>
                    <th className="px-4 py-2 text-center text-gray-900 dark:text-white font-bold">
                      Tuo Voto
                    </th>
                    <th className="px-4 py-2 text-center text-gray-900 dark:text-white font-bold">
                      Voto Reale
                    </th>
                    <th className="px-4 py-2 text-center text-gray-900 dark:text-white font-bold">
                      Punteggio
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((game) => (
                    <tr
                      key={game.id}
                      className="border-b border-gray-200 dark:border-gray-700"
                    >
                      <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                        {game.movieTitle}
                      </td>
                      <td className="px-4 py-2 text-center text-gray-700 dark:text-gray-300">
                        {game.userRating.toFixed(1)}
                      </td>
                      <td className="px-4 py-2 text-center text-gray-700 dark:text-gray-300">
                        {game.actualRating.toFixed(1)}
                      </td>
                      <td className="px-4 py-2 text-center font-bold text-pink-600 dark:text-pink-400">
                        {game.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-gray-600 dark:text-gray-400">
              Nessuna partita ancora.
            </p>
          )}

          {history.length > 0 && (
            <div className="mt-4 flex justify-between items-center">
              <button
                onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                disabled={historyPage === 1}
                className="px-4 py-2 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white rounded-lg font-bold transition"
              >
                Precedente
              </button>
              <span className="text-gray-700 dark:text-gray-300">
                Pagina {historyPage}
              </span>
              <button
                onClick={() => setHistoryPage((p) => p + 1)}
                className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-bold transition"
              >
                Prossima
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
