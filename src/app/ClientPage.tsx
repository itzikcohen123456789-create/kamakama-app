'use client';

import { useState } from 'react';

export default function ClientPage({ questionId, questionText, initialVotesFor, initialVotesAgainst, hasVotedInitially }: any) {
  const [step, setStep] = useState(hasVotedInitially ? 3 : 1);
  const [userChoice, setUserChoice] = useState('בעד');
  const [bet, setBet] = useState(50);
  
  const totalVotes = initialVotesFor + initialVotesAgainst;
  const realResult = totalVotes === 0 ? 50 : Math.round(((userChoice === 'בעד' ? initialVotesFor : initialVotesAgainst) / totalVotes) * 100);

  const goToStep2 = (choice: string) => {
    setUserChoice(choice);
    setStep(2);
  };

  const goToStep3 = async () => {
    setStep(3);
    // נשלח את ההצבעה לשרת (מפעיל מאחורי הקלעים את השתילת עוגייה)
    await fetch('/api/vote', {
      method: 'POST',
      body: JSON.stringify({ questionId, choice: userChoice, bet }),
    });
  };

  const getCardDetails = () => {
    if (realResult < 50) {
      return bet >= 50 
        ? { title: 'חי בסרט.', desc: `היית בטוח ש-${bet}% מהעם איתך. בפועל, אתה במיעוט מוחלט.` }
        : { title: 'קול במדבר.', desc: `ידעת שאתה במיעוט והערכת נכון. אתה מחובר לשטח.` };
    } else {
      return bet >= 50 
        ? { title: 'בלב הקונצנזוס.', desc: `הערכת ש-${bet}% מהעם איתך, וצדקת. אתה הזרם המרכזי.` }
        : { title: 'חרדה מוגזמת.', desc: `היית בטוח שרק ${bet}% מסכימים איתך? צא מהפאניקה, רוב המדינה איתך.` };
    }
  };

  const card = getCardDetails();

  return (
    <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 max-w-xl mx-auto w-full">
      <div className="absolute top-6 left-0 right-0 text-center">
        <span className="font-anton text-3xl tracking-wide text-[#06B6D4]">KAMA<span className="text-[#F59E0B]">KAMA</span></span>
      </div>

      {step === 1 && (
        <div className="w-full flex flex-col items-center text-center animate-fade-in-up">
          <span className="bg-[#1E293B] text-[#06B6D4] px-4 py-1 rounded-full font-bold text-sm mb-6 shadow-lg">השאלה היומית</span>
          <h1 className="font-frank font-black text-5xl sm:text-6xl leading-tight mb-12 text-balance">{questionText}</h1>
          <div className="flex gap-4 w-full">
            <button onClick={() => goToStep2('בעד')} className="flex-1 bg-[#1E293B] hover:bg-[#F59E0B] hover:text-[#0F172A] border-2 border-[#1E293B] hover:border-[#F59E0B] text-2xl font-bold py-5 rounded-2xl transition-all duration-300">בעד</button>
            <button onClick={() => goToStep2('נגד')} className="flex-1 bg-[#1E293B] hover:bg-[#F59E0B] hover:text-[#0F172A] border-2 border-[#1E293B] hover:border-[#F59E0B] text-2xl font-bold py-5 rounded-2xl transition-all duration-300">נגד</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="w-full flex flex-col text-center animate-fade-in-up">
          <h2 className="font-frank font-black text-4xl leading-tight mb-4 text-balance">כמה אחוזים מהעם בחרו <span className="text-[#06B6D4]">{userChoice}</span>?</h2>
          <p className="text-gray-400 mb-10 text-lg">תגרור, תהמר, ותראה כמה אתה מחובר.</p>
          <div className="relative w-full mb-10 bg-[#1E293B] p-8 rounded-3xl shadow-xl">
            <div className="font-anton text-7xl text-[#F59E0B] mb-8">{bet}%</div>
            <input type="range" min="0" max="100" value={bet} onChange={(e) => setBet(parseInt(e.target.value))} className="w-full h-2 bg-[#0F172A] rounded-lg appearance-none cursor-pointer" />
          </div>
          <button onClick={goToStep3} className="w-full bg-[#06B6D4] text-[#0F172A] hover:bg-white text-2xl font-black py-5 rounded-2xl uppercase tracking-wide transition-all shadow-lg">נעל הצבעה</button>
        </div>
      )}

      {step === 3 && (
        <div className="w-full flex flex-col items-center text-center animate-fade-in">
          <span className="text-gray-400 font-bold text-xl mb-2">המציאות:</span>
          <div className="font-anton text-[9rem] text-[#06B6D4] leading-none mb-6 drop-shadow-lg">{realResult}%</div>
          <div className="bg-[#1E293B] rounded-3xl p-8 w-full shadow-2xl border-t-4 border-[#F59E0B]">
            <h3 className="font-frank font-black text-4xl mb-3 text-white">{card.title}</h3>
            <p className="text-lg text-gray-300 leading-tight">{card.desc}</p>
          </div>
          <button className="mt-6 w-full bg-[#25D366] hover:bg-[#1ebd5b] text-white text-xl font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-3">
            שלח תוצאה לוואטסאפ
          </button>
        </div>
      )}
    </main>
  );
}