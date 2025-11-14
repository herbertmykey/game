import React, { useState, useEffect, useRef } from 'react';

export default function GuessTheNumber() {
    const [secret, setSecret] = useState(null);
    const [minVal, setMinVal] = useState(1);
    const [maxVal, setMaxVal] = useState(20);
    const [attemptsLeft, setAttemptsLeft] = useState(3);
    const [score, setScore] = useState(0);
    const [guess, setGuess] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('warn');
    const [difficulty, setDifficulty] = useState('1:20');
    const [hint, setHint] = useState('');
    const [problemText, setProblemText] = useState('');
    const guessInputRef = useRef(null);

    function randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function parseRange(value) {
        const [minS, maxS] = value.split(':');
        return { min: Number(minS) || 1, max: Number(maxS) || 20 };
    }

    function isPrime(n) {
        if (n <= 1) return false;
        if (n <= 3) return true;
        if (n % 2 === 0) return false;
        for (let i = 3; i * i <= n; i += 2) {
            if (n % i === 0) return false;
        }
        return true;
    }

    function getNumberHint(n) {
        const parity = n % 2 === 0 ? 'Even' : 'Odd';
        const primeNote = n === 1 ? '1 (neither prime nor composite)' : (isPrime(n) ? 'Prime' : 'Composite');
        return `${parity} • ${primeNote}`;
    }

    function showMessage(text, type = 'warn') {
        setMessage(text);
        setMessageType(type);
    }

    function generateRound() {
        const range = parseRange(difficulty);
        setMinVal(range.min);
        setMaxVal(range.max);
        const newSecret = randInt(range.min, range.max);
        setSecret(newSecret);
        setAttemptsLeft(3);
        setProblemText(`I'm thinking of a number between ${range.min} and ${range.max}. What's your guess?`);
        setHint(`Extra hint: ${getNumberHint(newSecret)}`);
        setMessage('');
        setGuess('');
        setTimeout(() => guessInputRef.current?.focus(), 0);
    }

    function checkAnswer() {
        const val = guess.trim();
        if (val === '') {
            showMessage('Enter a number to check.');
            return;
        }
        const guessNum = Number(val);
        if (Number.isNaN(guessNum)) {
            showMessage('Invalid number.');
            return;
        }
        if (guessNum < minVal || guessNum > maxVal) {
            showMessage(`Please guess between ${minVal} and ${maxVal}.`);
            return;
        }

        if (guessNum === secret) {
            setScore(prev => prev + 5);
            showMessage(`Correct! It was ${secret}. New round...`, 'ok');
            setTimeout(generateRound, 900);
        } else {
            const newAttempts = attemptsLeft - 1;
            setAttemptsLeft(newAttempts);
            if (newAttempts <= 0) {
                showMessage(`Out of attempts. The number was ${secret}. New round...`);
                setTimeout(generateRound, 1200);
            } else {
                const hintText = guessNum < secret ? 'Try higher.' : 'Try lower.';
                showMessage(`Incorrect. ${hintText}`);
                setGuess('');
            }
        }
    }

    function handleSkip() {
        showMessage(`Skipped. The number was ${secret}. Starting new round.`);
        setTimeout(generateRound, 700);
    }

    function handleNewGame() {
        setScore(0);
        generateRound();
    }

    function handleDifficultyChange(e) {
        setDifficulty(e.target.value);
    }

    // Initialize on mount
    useEffect(() => {
        generateRound();
    }, []);

    // Handle difficulty change
    useEffect(() => {
        generateRound();
    }, [difficulty]);

    return (
        <div className="wrap" style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '24px' }}>
                <h1 style={{ textAlign: 'center', margin: '0 0 8px' }}>Guess the Number</h1>
                <p style={{ textAlign: 'center', margin: '0 0 20px', fontSize: '14px', color: 'var(--muted)' }}>
                    I'm thinking of a number between the range shown. You get 3 attempts per round.
                </p>

                <div id="game">
                    <div style={{ textAlign: 'center', fontSize: '28px', fontWeight: '700', marginBottom: '20px' }}>
                        {problemText || '—'}
                    </div>
                    <div style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--muted)', fontSize: '14px' }}>
                        {hint || '—'}
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                        <input
                            ref={guessInputRef}
                            id="guess"
                            type="number"
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder="Enter your guess"
                            value={guess}
                            onChange={e => setGuess(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && checkAnswer()}
                            style={{
                                flex: 1,
                                padding: '10px',
                                borderRadius: '8px',
                                border: '1px solid rgba(255,255,255,0.1)',
                                background: 'rgba(255,255,255,0.05)',
                                color: '#e6eef6'
                            }}
                        />
                        <button onClick={checkAnswer} className="btn">Check</button>
                        <button onClick={handleSkip} className="btn ghost">Skip</button>
                    </div>

                    {message && (
                        <div
                            className={`msg ${messageType === 'ok' ? 'ok' : 'warn'}`}
                            style={{
                                marginBottom: '16px',
                                textAlign: 'center',
                                padding: '12px',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}
                        >
                            {message}
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                        <div style={{
                            padding: '14px',
                            background: 'rgba(255,255,255,0.03)',
                            borderRadius: '8px',
                            textAlign: 'center',
                            border: '1px solid rgba(255,255,255,0.02)'
                        }}>
                            <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>Attempts Left</div>
                            <div style={{ fontSize: '22px', fontWeight: '700' }}>{attemptsLeft}</div>
                        </div>
                        <div style={{
                            padding: '14px',
                            background: 'rgba(255,255,255,0.03)',
                            borderRadius: '8px',
                            textAlign: 'center',
                            border: '1px solid rgba(255,255,255,0.02)'
                        }}>
                            <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>Score</div>
                            <div style={{ fontSize: '22px', fontWeight: '700' }}>{score}</div>
                        </div>
                    </div>

                    <div style={{
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap'
                    }}>
                        <button onClick={handleNewGame} className="btn ghost">New Game</button>
                        <div style={{ fontSize: '13px' }}>
                            Range:
                            <select
                                id="difficulty"
                                value={difficulty}
                                onChange={handleDifficultyChange}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--accent)',
                                    marginLeft: '6px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    fontSize: '13px'
                                }}
                            >
                                <option value="1:10">Easy (1–10)</option>
                                <option value="1:20">Normal (1–20)</option>
                                <option value="1:50">Hard (1–50)</option>
                            </select>
                        </div>
                    </div>
                </div>

                <footer style={{ marginTop: '20px', textAlign: 'center', fontSize: '12px', color: 'var(--muted)' }}>
                    Correct guess +5 points. Skip reveals the number.
                </footer>
            </div>
        </div>
    );
}