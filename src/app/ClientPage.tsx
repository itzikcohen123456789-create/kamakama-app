'use client';

import { useState } from 'react';

interface ClientPageProps {
  questionId: string;
  questionText: string;
  initialVotesFor: number;
  initialVotesAgainst: number;
  hasVotedInitially: boolean;
  initialChoice?: string;
  initialBet?: number;
}

export default function ClientPage({
  questionId,
  questionText,
  initialVotesFor,
  initialVotesAgainst,
  hasVotedInitially,
  initialChoice,
  initialBet,
}: ClientPageProps) {
  const [step, setStep] = useState(hasVotedInitially ? 3 : 1);
  const [userChoice, setUserChoice] = useState(initialChoice === 'נגד' ? 'נגד' : 'בעד');
  const [bet, setBet] = useState(typeof initialBet === 'number' ? initialBet : 50);
  const [votesFor, setVotesFor] = useState(initialVotesFor);
  const [votesAgainst, setVotesAgainst] = useState(initialVotesAgainst);

  const totalVotes = votesFor + votesAgainst;
  const realResult =
    totalVotes === 0
      ? 50
      : Math.round(((userChoice === 'בעד' ? votesFor : votesAgainst) / totalVotes) * 100);

  const goToStep2 = (choice: 'בעד' | 'נגד') => {
    setUserChoice(choice);
    setStep(2);
  };

  const goToStep3 = async () => {
    if (userChoice === 'בעד') setVotesFor((v) => v + 1);
    else setVotesAgainst((v) => v + 1);
    setStep(3);

    try {
      await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, choice: userChoice, bet }),
      });
    } catch {
      // Keep UI responsive even if network drops temporarily
    }
  };

  const getCardDetails = () => {
    if (realResult < 50) {
      return bet >= 50
        ? {
            title: 'חי בסרט.',
            desc: (
              <>
                היית בטוח ש-<span className="kk-hl-amber">{bet}%</span> מהעם איתך.
                <br />
                בפועל, אתה במיעוט מוחלט.
              </>
            ),
            shareTitle: 'חי בסרט',
          }
        : {
            title: 'קול במדבר.',
            desc: (
              <>
                ידעת שאתה במיעוט והערכת נכון.
                <br />
                אף אחד כמעט לא חושב כמוך, אבל אתה מחובר לשטח.
              </>
            ),
            shareTitle: 'קול במדבר',
          };
    }
    return bet >= 50
      ? {
          title: 'בלב הקונצנזוס.',
          desc: (
            <>
              הערכת ש-<span className="kk-hl-amber">{bet}%</span> מהעם איתך, וצדקת.
              <br />
              אתה הזרם המרכזי של ישראל.
            </>
          ),
          shareTitle: 'בלב הקונצנזוס',
        }
      : {
          title: 'חרדה מוגזמת.',
          desc: (
            <>
              היית בטוח שרק <span className="kk-hl-amber">{bet}%</span> מסכימים איתך?
              <br />
              צא מהפאניקה, רוב המדינה חושבת בדיוק כמוך.
            </>
          ),
          shareTitle: 'חרדה מוגזמת',
        };
  };

  const card = getCardDetails();

  const shareToWhatsApp = () => {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://kamakama-app-production.up.railway.app';
    const text = `הימרתי ש-${bet}% מהעם בחרו ${userChoice} — בפועל יצא ${realResult}% (${card.shareTitle})!\n${questionText}\nנראה כמה לכם ייצא:\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <main className="kk-main">
      <header className="kk-header">
        <span className="kk-brand">
          KAMA<span>KAMA</span>
        </span>
      </header>

      {step === 1 && (
        <section className="kk-step" key="step-1">
          <span className="kk-pill">השאלה היומית</span>
          <h1 className="kk-q-title">{questionText}</h1>
          <div className="kk-btn-row">
            <button type="button" onClick={() => goToStep2('בעד')} className="kk-choice-btn">
              בעד
            </button>
            <button type="button" onClick={() => goToStep2('נגד')} className="kk-choice-btn">
              נגד
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="kk-step" key="step-2">
          <h2 className="kk-s2-title">
            כמה אחוזים מהעם בחרו <span className="kk-hl-cyan">{userChoice}</span>?
          </h2>
          <p className="kk-s2-sub">תגרור, תהמר, ותראה כמה אתה מחובר.</p>
          <div className="kk-slider-card">
            <div className="kk-bet-val">{bet}%</div>
            <input
              type="range"
              min="0"
              max="100"
              value={bet}
              onChange={(e) => setBet(parseInt(e.target.value, 10))}
              className="kk-slider"
              style={{
                background: `linear-gradient(to left, #F59E0B ${bet}%, #0F172A ${bet}%)`,
              }}
              aria-label="אחוז המצביעים הצפוי"
            />
            <div className="kk-range-labels">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>
          <button type="button" onClick={goToStep3} className="kk-lock-btn">
            נעל הצבעה
          </button>
        </section>
      )}

      {step === 3 && (
        <section className="kk-step" key="step-3">
          <span className="kk-s3-label">המציאות:</span>
          <div className="kk-real-val">{realResult}%</div>
          <div className="kk-result-card">
            <h3 className="kk-card-title">{card.title}</h3>
            <p className="kk-card-desc">{card.desc}</p>
          </div>
          <button type="button" onClick={shareToWhatsApp} className="kk-wa-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
            </svg>
            שלח תוצאה לוואטסאפ
          </button>
        </section>
      )}
    </main>
  );
}
