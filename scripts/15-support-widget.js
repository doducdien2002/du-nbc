// Khung chat hỗ trợ HOÀN NHANH: trợ lý hướng dẫn chạy ngay trên trang, không gửi dữ liệu đi đâu.
(() => {
    const widget = document.getElementById('bc-support-widget');
    const panel = document.getElementById('bc-support-panel');
    const toggle = widget?.querySelector('[data-support-toggle]');
    const body = widget?.querySelector('[data-support-messages]');
    const compose = widget?.querySelector('[data-support-compose]');
    if (!widget || !panel || !toggle || !body || !compose) return;

    const isEnglish = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');

    const BROKERS = {
        exness: { name: 'Exness', info: 'Tài khoản ECN/Standard, nạp từ $10, đòn bẩy tới 1:Unlimited. Hoàn phí trả hằng ngày theo điều kiện sàn.' },
        gtcfx: { name: 'GTCFX', info: 'Tài khoản Standard (không yêu cầu nạp tối thiểu, đòn bẩy tới 1:2000) và ECN. Nền tảng MT4, MT5, GTC Go.' },
        vtmarkets: { name: 'VT Markets', info: 'Tài khoản ECN, có chương trình Volume Bonus. Nền tảng MT4, MT5.' },
        vantage: { name: 'Vantage', info: 'Tài khoản ECN, nạp từ $50, đòn bẩy tùy khu vực. Nền tảng MT4, MT5, WebTrader.' },
        fpg: { name: 'FPG', info: 'Tài khoản ECN và PRO, nạp từ $50, đòn bẩy tới 1:500. Cho phép EA và hedging.' },
    };

    const scrollToBroker = (key) => {
        const card = document.querySelector(`#exchanges .partner-card[data-broker="${key}"]`) || document.getElementById('exchanges');
        if (!card) return;
        setOpen(false);
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('hn-card-flash');
        window.setTimeout(() => card.classList.remove('hn-card-flash'), 1800);
    };

    const scrollBody = () => { body.scrollTop = body.scrollHeight; };

    const addMessage = (text, fromUser = false, action = null) => {
        const bubble = document.createElement('div');
        bubble.className = `hn-chat-msg${fromUser ? ' is-user' : ''}`;
        bubble.textContent = text;
        if (action) {
            const link = document.createElement('a');
            link.className = 'hn-chat-cta';
            link.href = action.href || '#exchanges';
            link.textContent = `${action.label} →`;
            link.addEventListener('click', (event) => {
                if (action.broker !== undefined) {
                    event.preventDefault();
                    scrollToBroker(action.broker);
                } else if (link.getAttribute('href').startsWith('#')) {
                    setOpen(false);
                }
            });
            bubble.append(document.createElement('br'), link);
        }
        body.append(bubble);
        scrollBody();
    };

    // hiện dấu "đang gõ" rồi mới trả lời cho tự nhiên
    const reply = (text, action) => {
        const typing = document.createElement('div');
        typing.className = 'hn-chat-msg hn-chat-typing';
        typing.innerHTML = '<i></i><i></i><i></i>';
        body.append(typing);
        scrollBody();
        window.setTimeout(() => { typing.remove(); addMessage(text, false, action); }, 650);
    };

    const TOPICS = {
        rebate: () => ['3 bước để nhận hoàn phí:\n1. Chọn sàn trong danh sách 5 sàn.\n2. Đăng ký tài khoản qua liên kết HOÀN NHANH (hoặc nhập mã giới thiệu).\n3. Giao dịch như bình thường, khoản hoàn được trả theo lịch của từng sàn.', { label: 'Xem 5 sàn', href: '#exchanges' }],
        rates: () => ['Mức hoàn khác nhau theo sàn, loại tài khoản và sản phẩm. Anh/Chị có thể dùng máy tính hoàn phí ở đầu trang để ước tính, hoặc chọn một sàn bên trên để xem chi tiết.', { label: 'Mở máy tính hoàn phí', href: '#bc-lot-calculator-title' }],
        link: () => ['Nếu đã có tài khoản sàn, nhiều sàn cho phép chuyển về đối tác HOÀN NHANH. Anh/Chị nhắn Zalo hoặc Telegram ở cuối khung chat, gửi email đăng ký tài khoản (không gửi mật khẩu/OTP) để được kiểm tra.'],
        human: () => ['Anh/Chị bấm Zalo, WhatsApp hoặc Telegram ở cuối khung chat để nói chuyện trực tiếp với nhân viên. Không gửi mật khẩu hoặc mã OTP cho bất kỳ ai.'],
    };
    const TOPIC_LABELS = { rebate: 'Cách nhận hoàn phí', rates: 'Mức hoàn theo sàn', link: 'Tôi đã có tài khoản sàn', human: 'Gặp nhân viên hỗ trợ' };

    const responseFor = (input) => {
        const text = input.toLocaleLowerCase('vi');
        const broker = Object.entries(BROKERS).find(([key, b]) => text.includes(key) || text.includes(b.name.toLowerCase()) || (key === 'vtmarkets' && /\bvt\b/.test(text)) || (key === 'gtcfx' && text.includes('gtc')));
        if (broker) return brokerReply(broker[0]);
        if (/mức|bao nhiêu|lot|rate|\$/.test(text)) return TOPICS.rates();
        if (/đã có|chuyển|link tài khoản|ib cũ/.test(text)) return TOPICS.link();
        if (/nhân viên|tư vấn|người thật|gọi|zalo|tele|support/.test(text)) return TOPICS.human();
        if (/cách|nhận|đăng ký|bắt đầu|hoàn phí|backcom|register/.test(text)) return TOPICS.rebate();
        return ['Mình chưa hiểu rõ câu hỏi. Anh/Chị chọn một sàn hoặc chủ đề ở trên, hoặc nhắn trực tiếp nhân viên qua Zalo/Telegram bên dưới nhé.'];
    };

    const brokerReply = (key) => {
        const b = BROKERS[key];
        return [`${b.name}: ${b.info}\nĐăng ký qua HOÀN NHANH để được hoàn một phần phí giao dịch.`, { label: `Xem điều kiện & đăng ký ${b.name}`, broker: key }];
    };

    const ask = (userText, answerFn) => {
        addMessage(userText, true);
        const [text, action] = answerFn();
        reply(text, action);
    };

    function setOpen(open, moveFocus = false) {
        widget.classList.toggle('is-open', open);
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Đóng trợ lý HOÀN NHANH' : 'Mở trợ lý HOÀN NHANH');
        if (open) {
            widget.classList.add('is-seen');
            if (moveFocus) window.setTimeout(() => compose.elements.message.focus({ preventScroll: true }), 60);
        }
    }

    toggle.addEventListener('click', () => setOpen(!widget.classList.contains('is-open'), true));
    widget.querySelectorAll('[data-support-close]').forEach((button) => button.addEventListener('click', () => setOpen(false)));

    widget.querySelectorAll('[data-chat-broker]').forEach((button) => {
        button.addEventListener('click', () => {
            const key = button.dataset.chatBroker;
            ask(`Tôi quan tâm sàn ${BROKERS[key].name}`, () => brokerReply(key));
        });
    });
    widget.querySelectorAll('[data-support-topic]').forEach((button) => {
        button.addEventListener('click', () => {
            const topic = button.dataset.supportTopic;
            ask(TOPIC_LABELS[topic], TOPICS[topic]);
        });
    });

    compose.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = compose.elements.message;
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        ask(text, () => (isEnglish()
            ? ['Thanks! For detailed help in English, please message us on Telegram or WhatsApp below.']
            : responseFor(text)));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && widget.classList.contains('is-open')) setOpen(false);
    });

    // lời chào nhỏ hiện sau vài giây, một lần mỗi phiên
    try {
        if (!sessionStorage.getItem('hn-chat-hint')) {
            window.setTimeout(() => {
                widget.classList.add('show-hint');
                sessionStorage.setItem('hn-chat-hint', '1');
                window.setTimeout(() => widget.classList.remove('show-hint'), 7000);
            }, 6000);
        }
    } catch (error) { /* sessionStorage có thể bị chặn */ }

    setOpen(false);
})();
