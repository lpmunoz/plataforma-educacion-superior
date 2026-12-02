import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

const client = new SQSClient({});

export const handler = async (event) => {
    console.log("Evento recibido:", JSON.stringify(event));

    try {
        const QUEUE_URL = process.env.QUEUE_URL;

        if (!QUEUE_URL) {
            throw new Error("La variable de entorno QUEUE_URL no está configurada");
        }

        let requestBody = {};

        if (event.body) {
            requestBody =
                typeof event.body === "string"
                    ? JSON.parse(event.body)
                    : event.body;
        } else {
            requestBody = event;
        }

        const command = new SendMessageCommand({
            QueueUrl: QUEUE_URL,
            MessageBody: JSON.stringify(requestBody)
        });

        await client.send(command);

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: "Respuesta guardada temporalmente de forma resiliente",
                status: "ACK",
                dataReceived: requestBody
            })
        };

    } catch (error) {
        console.error("Error al procesar la petición:", error);

        return {
            statusCode: 500,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                error: error.message
            })
        };
    }
};
