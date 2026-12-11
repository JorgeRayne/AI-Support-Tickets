import testServer from "./testServer.js";
import aiTicket from "../services/ai/aiTicket.js";
import aiAnalyticsEvaluaion from "../services/responseEvaluation.js";
import checkStatus from "../utils/checkStatus.js";

import '../models/index.js';


async function app() {
    try {
        await testServer();
        const ticket = await aiAnalyticsEvaluaion();

        const edited = checkStatus("edited", ticket)
        console.log(edited)
    } catch (error) {
        console.error(error);
    }
}

app();