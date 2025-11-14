
    
        const problemText = document.getElementById('problemText');
        const extraHintEl = document.getElementById('extraHint');
        const guessInput = document.getElementById('guess');
        const checkBtn = document.getElementById('checkBtn');
        const skipBtn = document.getElementById('skipBtn');
        const attemptsEl = document.getElementById('attempts');
        const scoreEl = document.getElementById('score');
        const messageEl = document.getElementById('message');
        const newGameBtn = document.getElementById('newGameBtn');
        const difficultySel = document.getElementById('difficulty');

        let secret = null;
        let minVal = 1;
        let maxVal = 20;
        let attemptsLeft = 3;
        let score = 0;

        function randInt(min, max){ return Math.floor(Math.random()*(max-min+1))+min; }

        function parseRange(value){
            const [minS, maxS] = value.split(':');
            return {min: Number(minS)||1, max: Number(maxS)||20};
        }

        function isPrime(n){
            if (n <= 1) return false;
            if (n <= 3) return true;
            if (n % 2 === 0) return false;
            for (let i = 3; i*i <= n; i += 2) {
                if (n % i === 0) return false;
            }
            return true;
        }

        function getNumberHint(n){
            const parity = (n % 2 === 0) ? 'Even' : 'Odd';
            let primeNote;
            if (n === 1) primeNote = '1 (neither prime nor composite)';
            else primeNote = isPrime(n) ? 'Prime' : 'Composite';
            return `${parity} • ${primeNote}`;
        }

        function generateRound() {
            const range = parseRange(difficultySel.value);
            minVal = range.min;
            maxVal = range.max;
            secret = randInt(minVal, maxVal);
            attemptsLeft = 3;
            attemptsEl.textContent = attemptsLeft;
            problemText.textContent = `I'm thinking of a number between ${minVal} and ${maxVal}. What's your guess?`;
            // show a subtle extra hint about parity/primality
            extraHintEl.textContent = `Extra hint: ${getNumberHint(secret)}`;
            messageEl.style.display = 'none';
            guessInput.value = '';
            guessInput.focus();
        }

        function showMessage(text, type='warn'){
            messageEl.textContent = text;
            messageEl.className = 'msg ' + (type === 'ok' ? 'ok' : 'warn');
            messageEl.style.display = 'block';
        }

        function checkAnswer() {
            const val = guessInput.value.trim();
            if (val === '') return showMessage('Enter a number to check.');
            const guess = Number(val);
            if (Number.isNaN(guess)) return showMessage('Invalid number.');

            if (guess < minVal || guess > maxVal) {
                return showMessage(`Please guess between ${minVal} and ${maxVal}.`);
            }

            if (guess === secret) {
                score += 5;
                scoreEl.textContent = score;
                showMessage(`Correct! It was ${secret}. New round...`, 'ok');
                setTimeout(generateRound, 900);
            } else {
                attemptsLeft -= 1;
                attemptsEl.textContent = attemptsLeft;
                if (attemptsLeft <= 0) {
                    showMessage(`Out of attempts. The number was ${secret}. New round...`);
                    setTimeout(generateRound, 1200);
                } else {
                    const hint = guess < secret ? 'Try higher.' : 'Try lower.';
                    showMessage(`Incorrect. ${hint}`);
                    guessInput.select();
                }
            }
        }

        checkBtn.addEventListener('click', checkAnswer);
        guessInput.addEventListener('keydown', e => { if (e.key === 'Enter') checkAnswer(); });

        skipBtn.addEventListener('click', () => {
            showMessage(`Skipped. The number was ${secret}. Starting new round.`);
            setTimeout(generateRound, 700);
        });

        newGameBtn.addEventListener('click', () => {
            score = 0;
            scoreEl.textContent = score;
            generateRound();
        });

        difficultySel.addEventListener('change', generateRound);

        generateRound();
    