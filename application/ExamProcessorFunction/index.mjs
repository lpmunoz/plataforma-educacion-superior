import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = "ExamSubmissions";

export const handler = async (event) => {
    console.log(`Procesando lote de ${event.Records.length} mensajes desde SQS`);

    for (const record of event.Records) {
        try {
            // El cuerpo del mensaje viene serializado desde SQS
            const messageBody = JSON.parse(record.body);
            
            const { studentId, examId, questionId, answer } = messageBody;
            
            // Preparar el ítem para DynamoDB
            const putParams = {
                TableName: TABLE_NAME,
                Item: {
                    submissionId: `${studentId}#${examId}#${questionId}`, // Clave primaria compuesta o única
                    studentId: studentId,
                    examId: examId,
                    questionId: questionId,
                    answer: answer,
                    submittedAt: new Date().toISOString()
                }
            };

            await docClient.send(new PutCommand(putParams));
            console.log(`Respuesta guardada en DynamoDB para el estudiante: ${studentId}`);
            
        } catch (error) {
            console.error(`Error procesando el mensaje ${record.messageId}:`, error);
            // Si lanzas un error aquí, SQS reintentará procesar el mensaje según su política de reintentos (DLQ)
            throw error;
        }
    }

    return { status: "Batch processed successfully" };
};