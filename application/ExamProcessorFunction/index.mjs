import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = "ExamSubmissions";

export const handler = async (event) => {
    console.log(`Procesando lote de ${event.Records.length} mensajes desde SQS`);

    for (const record of event.Records) {
        try {
            const messageBody = JSON.parse(record.body);
            
            const { studentId, examId, questionId, answer } = messageBody;
            
            const putParams = {
                TableName: TABLE_NAME,
                Item: {
                    submissionId: `${studentId}#${examId}#${questionId}`,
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
            throw error;
        }
    }

    return { status: "Batch processed successfully" };
};