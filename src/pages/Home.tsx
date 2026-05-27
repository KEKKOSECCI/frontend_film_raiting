import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-6xl font-bold text-gray-900 dark:text-white mb-4">
          🎬 Film Rating Guessr
        </h1>
        <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">
          Indovina il rating dei film e mettiti alla prova con altri giocatori!
        </p>

        {!user ? (
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate("/register")}
              className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white text-lg font-bold rounded-lg transition"
            >
              Registrati Gratis
            </button>
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold rounded-lg transition"
            >
              Accedi
            </button>
          </div>
        ) : (
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate("/game")}
              className="px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white text-lg font-bold rounded-lg transition"
            >
              Inizia a Giocare
            </button>
            <button
              onClick={() => navigate("/ranking")}
              className="px-8 py-4 bg-orange-600 hover:bg-orange-700 text-white text-lg font-bold rounded-lg transition"
            >
              Vedi Ranking
            </button>
          </div>
        )}
      </div>

      {/* Features */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
          Come funziona?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="text-4xl mb-4">🎥</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
              Ricevi un Film
            </h3>
            <p className="text-gray-700 dark:text-gray-300">
              Ogni partita ti presenta un film casuale con la sua descrizione e
              poster.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="text-4xl mb-4">⭐</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
              Dai un Rating
            </h3>
            <p className="text-gray-700 dark:text-gray-300">
              Indovina il voto del film su una scala da 0 a 10 basandoti su
              descrizione e poster.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="text-4xl mb-4">🏆</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
              Guadagna Punti
            </h3>
            <p className="text-gray-700 dark:text-gray-300">
              Ottieni punti in base alla precisione del tuo voto e sali nella
              classifica globale.
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 py-16">
        <div className="container mx-auto px-4 text-center text-white">
          <h2 className="text-3xl font-bold mb-8">Unisciti alla comunità!</h2>
          <p className="text-xl">
            Competisci con giocatori da tutto il mondo e diventa il migliore
            estimatore di film.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
