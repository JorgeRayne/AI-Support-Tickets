import aiTicket from "../services/ai/aiTicket.js";
import checkStatus from "../utils/checkStatus.js";
import validateFeedback from "../utils/statusHelper.js";
import aiAnalyticsEvaluaion from "../services/responseEvaluation.js";
import statusCaller from "../utils/statusHelper.js";

async function createAiInteraction(req, res, next) {
    try {
        const user = req.user;
        const ticketId = req.params.id;

        console.log(user)

        if(!user) {
            const error = new Error('Please Login.');
            error.statusCode = 401;

            throw error;
        };

        console.log('Controller are clear');

        const newAiTicket = await aiTicket.createAnalysisTicket(ticketId, user);

        return newAiTicket;
    } catch (error) {
        next(error);
    }
}

async function udpateAiInteraction(req, res, next){
    try{
        const aiTicketId = req.params.id;

        const user = req.user;

        const requestBody = {
            status: req.body.status,
            comment: req.body.comment,
            finalResponse: req.body.finalResponse,
        }

        if(!aiTicketId){
            const error = new Error('Ticket id is required');
            error.statusCode = 0;

            throw error
        };

        if(!['accepted', 'edited', 'rejected', 'pending'].includes(req.body.status)){
            const error = 'Please check stutus';
            error.statusCode = 0;
        }


        const notValid = Object.entries(req.body).filter(([key, value] ) => {
            return typeof value !== 'string'
        })
        
        if(notValid.length > 0) {
            const error = new Error("Invalid Input. Please Check before submitting.");
            error.status = 0
        }

        validateFeedback(requestBody);

        // if(!statusChecker){
        //     const error = new Error("Please ticket status.");
        //     error.statusCode = 0

        //     throw error;
        // }

        const udpatedAiInteractionTicket = await aiTicket.updateFeedback(aiTicketId, requestBody, user);

        return res.status(200).json(
            {
                message: 'success',
                ticket: udpatedAiInteractionTicket,
            }
        );

    } catch(error) {
        next(error)
    }
    
}

async function aiAnalytics(req, res, next) {
    try {
        const status = ['pending', 'edited', 'rejected', 'accepted'];

        const ticketFeedback = await aiAnalyticsEvaluaion()

        // const statusAnalysis = status.map(status => { 

        //     const analysisResult = checkStatus(status, ticketFeedback);
        //     const totalAiSuggestedResponse = analysisResult.length

        //     return {
        //         status: status,
        //         ticketFeedbackStatus: analysisResult,
        //         totalAiSuggestedResponse: totalAiSuggestedResponse,
        //     }
        // })

        // const totalAiSuggestionResponse = statusAnalysis.map(feedback => {

        //     const total = feedback.ticketFeedbackStatus.length.reduce((partialSum, a) => partialSum + a, 0);
        //     // const percentagePerStatus = ''

        //     return total
        // })

        // console.log(totalAiSuggestionResponse)

        const aiSuggetedResponse = await Promise.all(
            status.map(async status => {
                const analysisResult = await checkStatus(status, ticketFeedback);

                const statusPercentage = (analysisResult.length / ticketFeedback.length) * 100;

    

                return {
                    status,
                    totalAiSuggestedResponse: analysisResult.length,
                    percentage: statusPercentage,
                };
            })
        );

        return res.status(200).json({
            success: true,
            aiSuggetedResponse,
            // reponse,
        });
        
        
    } catch (error) {
        next(error);
    }
}


export default {
    createAiInteraction,
    udpateAiInteraction,
    aiAnalytics,
}