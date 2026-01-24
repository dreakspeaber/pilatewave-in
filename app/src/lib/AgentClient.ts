export type MessageContent = {
    type: 'render' | 'elicitation' | 'notification' | 'text' | 'control';
    component?: string;
    props?: any;
    text?: string;
    id?: string;
};

export class AgentClient {
    private sse: EventSource | null = null;
    private onMessageCallback: (message: MessageContent) => void;
    private sessionId: string | null = null;
    private reconnectTimeout: number | null = null;

    constructor(onMessage: (message: MessageContent) => void) {
        this.onMessageCallback = onMessage;
    }

    connect(sessionId: string) {
        this.sessionId = sessionId;
        if (this.sse) {
            this.sse.close();
        }

        console.log('Connecting to SSE:', sessionId);
        this.sse = new EventSource(`http://localhost:8000/connect/${sessionId}`);

        this.sse.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                console.log('SSE Message:', data);
                this.onMessageCallback(data);
            } catch (e) {
                console.error('Failed to parse SSE message', e);
            }
        };

        this.sse.onerror = (err) => {
            console.error('SSE Error:', err);
            this.sse?.close();

            // Attempt to reconnect after 3 seconds
            if (!this.reconnectTimeout) {
                this.reconnectTimeout = window.setTimeout(() => {
                    this.reconnectTimeout = null;
                    if (this.sessionId) this.connect(this.sessionId);
                }, 3000);
            }
        };

        this.sse.onopen = () => {
            console.log('SSE Connected');
            if (this.reconnectTimeout) {
                clearTimeout(this.reconnectTimeout);
                this.reconnectTimeout = null;
            }
        }
    }

    async sendAction(action: any) {
        const response = await fetch('http://localhost:8000/action', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(action),
        });

        if (!response.ok) {
            throw new Error('Failed to send action');
        }

        return response.json();
    }

    disconnect() {
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
        }
        if (this.sse) {
            this.sse.close();
            this.sse = null;
        }
    }
}
