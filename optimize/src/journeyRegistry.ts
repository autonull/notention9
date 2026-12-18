import { getAllJourneys } from './registry.js';

export function getAllJourneyIds(): string[] {
    return getAllJourneys().map(j => j.id);
}

export function getJourneyById(id: string) {
    return getAllJourneys().find(j => j.id === id);
}