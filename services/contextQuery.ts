/**
 * contextQuery — merge context items from the browser-side tool adapters.
 *
 * For each requested adapter that has a stored connection, call its
 * `fetchContext`, then merge the results and sort them newest first.
 *
 * Note: no screen in the app calls this module at the moment; it is covered
 * by services/contextQuery.test.ts. Searching imported documents is done by
 * the local server instead (POST /api/context in apps/server).
 */

import type { IntegrationId, ContextQueryResponse, ToolContextItem } from '../types';
import { ADAPTERS, BaseAdapter } from './integrations';

export interface ContextQueryOptions {
    /** Free-text search passed to each adapter. */
    query: string;
    /** Which tools to query. Defaults to all connected data-source tools (excludes AI assistants). */
    sources?: IntegrationId[];
    /** Maximum items to return in total (soft cap per source = limit). */
    limit?: number;
}

/** Hard cap on total results returned regardless of source count or limit. */
const MAX_RESULTS = 50;

/**
 * Query context from all connected (or specified) data-source tool adapters.
 *
 * AI assistant adapters (ChatGPT, Claude, Gemini, Ollama) are excluded
 * automatically — they don't produce context items, they consume them.
 *
 * Results from different sources are interleaved chronologically so the caller
 * gets the most recent, most relevant context regardless of origin.
 */
export async function queryContext(
    options: ContextQueryOptions,
    adapters: Record<IntegrationId, BaseAdapter> = ADAPTERS
): Promise<ContextQueryResponse> {
    const { query, sources, limit = 10 } = options;

    // Determine which adapters to query — skip AI assistants (they return []).
    const allIds = Object.keys(adapters) as IntegrationId[];
    const adapterIds: IntegrationId[] = sources
        || allIds.filter((id) => !adapters[id]?.isAIAssistant);

    // Fire all adapter fetches concurrently.
    const fetchPromises = adapterIds.map(async (id): Promise<ToolContextItem[]> => {
        const adapter = adapters[id];
        if (!adapter) return [];

        const connection = adapter.loadConnection();
        if (!connection) return []; // Tool not connected — skip silently.

        try {
            return await adapter.fetchContext(connection, query, limit);
        } catch (err) {
            // A single adapter failure should not block results from others.
            console.warn(`[contextQuery] ${id} adapter failed:`, err);
            return [];
        }
    });

    const resultArrays = await Promise.all(fetchPromises);

    // Flatten and sort by date descending (newest first).
    // Apply a fixed maximum cap to prevent unexpectedly large payloads when
    // many tools are connected.
    const allItems: ToolContextItem[] = resultArrays
        .flat()
        .sort((a, b) => {
            const dateA = a.date ? new Date(a.date).getTime() : 0;
            const dateB = b.date ? new Date(b.date).getTime() : 0;
            return dateB - dateA;
        })
        .slice(0, MAX_RESULTS);

    return { query, results: allItems };
}
