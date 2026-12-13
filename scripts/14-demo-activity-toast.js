(() => {
    const toast = document.getElementById('bc-activity-toast');
    const message = document.getElementById('bc-activity-toast-message');
    const close = toast?.querySelector('.bc-activity-toast-close');
    if (!toast || !message || !close) return;

    // Ví dụ minh hoạ (không phải giao dịch thật), luôn có nhãn "Ví dụ minh hoạ" trên thông báo.
    const examples = [
        { key: 'exness', name: 'Exness', uid: '35***', amount: '5.20', time: 'vừa xong' },
        { key: 'gtcfx', name: 'GTCFX', uid: '63***', amount: '7.40', time: '1 phút trước' },
        { key: 'vtmarkets', name: 'VT Markets', uid: '19***', amount: '6.10', time: '2 phút trước' },
        { key: 'vantage', name: 'Vantage', uid: '47***', amount: '8.30', time: 'vừa xong' },
    ];
    const logo = document.getElementById('bc-activity-toast-logo');
    const time = document.getElementById('bc-activity-toast-time');
    const render = (item) => {
        message.innerHTML = '';
        message.append(`UID ${item.uid} nhận `);
        const amount = document.createElement('b');
        amount.textContent = `$${item.amount}`;
        message.append(amount, ` từ ${item.name}`);
        if (logo) logo.src = `assets/logos/${item.key}.png`;
        if (time) time.textContent = item.time;
        toast.style.setProperty('--hn-brand', `var(--hn-${item.key})`);
    };

    let index = 0;
    let timer = 0;
    let dismissed = false;
    let audioContext = null;
    let audioUnlocked = false;
    let soundedCurrentToast = false;

    const playChime = () => {
        if (!audioUnlocked || !audioContext || audioContext.state !== 'running') return;

        const now = audioContext.currentTime;
        [880, 1174.66].forEach((frequency, noteIndex) => {
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();
            const start = now + noteIndex * 0.11;
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(frequency, start);
            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.exponentialRampToValueAtTime(0.075, start + 0.018);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
            oscillator.connect(gain);
            gain.connect(audioContext.destination);
            oscillator.start(start);
            oscillator.stop(start + 0.25);
        });
    };

    const unlockAudio = () => {
        if (audioUnlocked) return;
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        try {
            audioContext = new AudioContextClass();
            audioContext.resume().then(() => {
                audioUnlocked = audioContext.state === 'running';
                if (audioUnlocked && toast.classList.contains('is-visible') && !soundedCurrentToast) {
                    soundedCurrentToast = true;
                    playChime();
                }
            }).catch(() => {});
        } catch (_) {
            audioContext = null;
        }
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    const showNext = () => {
        if (dismissed) return;
        render(examples[index]);
        toast.hidden = false;
        soundedCurrentToast = false;
        requestAnimationFrame(() => {
            toast.classList.add('is-visible');
            if (audioUnlocked) {
                soundedCurrentToast = true;
                playChime();
            }
        });
        timer = window.setTimeout(() => {
            toast.classList.remove('is-visible');
            timer = window.setTimeout(() => {
                toast.hidden = true;
                index = (index + 1) % examples.length;
                timer = window.setTimeout(showNext, 7000);
            }, 320);
        }, 5200);
    };

    close.addEventListener('click', () => {
        dismissed = true;
        window.clearTimeout(timer);
        toast.classList.remove('is-visible');
        window.setTimeout(() => { toast.hidden = true; }, 320);
    });

    // chờ khách xem trang một lúc rồi mới hiện thông báo đầu tiên
    timer = window.setTimeout(showNext, 4000);
})();
