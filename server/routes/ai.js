import express from 'express';
import aiController from '../contorllers/aiController.js';

const ai = express.Router();

ai.post('/:id/analyze', aiController.createAiInteraction);
ai.patch('/:id/analyze/update', aiController.udpateAiInteraction);

export default ai;