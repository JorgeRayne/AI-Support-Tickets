import aiTicket from "../services/ai/aiTicket.js";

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

        const { status, comment, finalResponse} = req.body;

        if(!aiTicketId){
            const error = new Error('Ticket id is required');
            error.statusCode = 0;

            throw error
        };

        if(!['accepted', 'edited', 'rejected', 'pending'].includes(req.body.status)){
            const error = 'Please check stutus';
            error.statusCode = 0;
        }

        const notValid = Object.entries(body).filter(([key, value] ) => {
            return typeof value !== 'string'
        })
        if(notValid) {
            const error = new Error("Invalid Input. Please Check before submitting.");
            error.status = 0
        }

        console.log(req.body);
        // const udpatedAiInteractionTicket = await aiTicket.updateFeedback(aiTicketId);

        // return udpatedAiInteractionTicket;

    } catch(error) {
        next(error)
    }
    
}


export default {
    createAiInteraction,
    udpateAiInteraction
}