import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

interface RankingUser {
  id: string;
  username: string;
  avatar?: string;
  totalGames: number;
  totalScore: number;
  averageScore: number;
}

const Ranking: React.FC = () => {
  const { token } = useAuth();
  const [users, setUsers] = useState<RankingUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const limit = 20;

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const client = axios.create({
    baseURL: API_URL,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  useEffect(() => {
    const fetchRanking = async () => {
      setIsLoading(true);
      try {
        const response = await client.get("/admin/ranking", {
          params: { page, limit },
        });
        setUsers(response.data.ranking);
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Errore nel caricamento della classifica";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRanking();
  }, [page, client]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-2xl text-gray-700 dark:text-gray-300">
          Caricamento classifica...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-900 dark:text-white">
          🏆 Ranking
        </h1>

        {error && (
          <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="px-6 py-4 text-left font-bold text-gray-900 dark:text-white">
                  Posizione
                </th>
                <th className="px-6 py-4 text-left font-bold text-gray-900 dark:text-white">
                  Username
                </th>
                <th className="px-6 py-4 text-center font-bold text-gray-900 dark:text-white">
                  Partite
                </th>
                <th className="px-6 py-4 text-center font-bold text-gray-900 dark:text-white">
                  Punteggio Totale
                </th>
                <th className="px-6 py-4 text-center font-bold text-gray-900 dark:text-white">
                  Media Voto
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => (
                <tr
                  key={user.id}
                  className={`border-b border-gray-200 dark:border-gray-700 ${
                    index % 2 === 0 ? "bg-gray-50 dark:bg-gray-700/30" : ""
                  }`}
                >
                  <td className="px-6 py-4">
                    <span className="text-2xl font-bold">
                      {index === 0
                        ? "🥇"
                        : index === 1
                          ? "🥈"
                          : index === 2
                            ? "🥉"
                            : index + 1}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                    {user.avatar && <span className="mr-2">{user.avatar}</span>}
                    {user.username}
                  </td>
                  <td className="px-6 py-4 text-center text-gray-700 dark:text-gray-300">
                    {user.totalGames}
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-orange-600 dark:text-orange-400">
                    {user.totalScore}
                  </td>
                  <td className="px-6 py-4 text-center text-gray-700 dark:text-gray-300">
                    {user.averageScore.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 flex justify-between items-center">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-6 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-lg font-bold transition"
          >
            Precedente
          </button>
          <span className="text-gray-700 dark:text-gray-300">
            Pagina {page}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold transition"
          >
            Prossima
          </button>
        </div>
      </div>
    </div>
  );
};

export default Ranking;
