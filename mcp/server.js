import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq, ilike, or, and } from 'drizzle-orm';
import { libraries, categories, libraryExternalMetadata } from '../server/db/schema.js';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is required in environment variables');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

const server = new Server(
  {
    name: 'libraryjs-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'search_libraries',
        description: 'Search for JavaScript libraries in the LibraryJS catalog by keyword or category.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Search term for library name or description' },
            limit: { type: 'number', description: 'Max results to return (default 10, max 25)' },
          },
        },
      },
      {
        name: 'get_library',
        description: 'Get detailed information about a specific library by its slug.',
        inputSchema: {
          type: 'object',
          properties: {
            slug: { type: 'string', description: 'Library slug (e.g. react, vite, tailwindcss)' },
          },
          required: ['slug'],
        },
      },
      {
        name: 'list_categories',
        description: 'List all active library categories in the catalog.',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === 'search_libraries') {
      const q = (args?.query || '').toString().trim();
      const limit = Math.min(25, Math.max(1, Number(args?.limit || 10)));

      const conditions = [eq(libraries.status, 'published')];
      if (q) {
        const pattern = `%${q}%`;
        conditions.push(or(ilike(libraries.name, pattern), ilike(libraries.shortDescription, pattern)));
      }

      const rows = await db
        .select({
          name: libraries.name,
          slug: libraries.slug,
          shortDescription: libraries.shortDescription,
          npmPackageName: libraries.npmPackageName,
          latestVersion: libraries.latestVersion,
          githubStars: libraryExternalMetadata.githubStars,
          npmDownloads: libraryExternalMetadata.npmDownloads,
        })
        .from(libraries)
        .leftJoin(libraryExternalMetadata, eq(libraries.id, libraryExternalMetadata.libraryId))
        .where(and(...conditions))
        .limit(limit);

      return {
        content: [{ type: 'text', text: JSON.stringify(rows, null, 2) }],
      };
    }

    if (name === 'get_library') {
      const slug = (args?.slug || '').toString().trim();
      if (!slug) {
        throw new Error('Slug is required');
      }

      const [lib] = await db.select().from(libraries).where(eq(libraries.slug, slug)).limit(1);
      if (!lib) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: 'Library not found' }) }] };
      }

      const [metadata] = await db
        .select()
        .from(libraryExternalMetadata)
        .where(eq(libraryExternalMetadata.libraryId, lib.id))
        .limit(1);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ ...lib, externalMetadata: metadata || null }, null, 2),
          },
        ],
      };
    }

    if (name === 'list_categories') {
      const rows = await db.select().from(categories).where(eq(categories.isActive, true));
      return {
        content: [{ type: 'text', text: JSON.stringify(rows, null, 2) }],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (err) {
    return {
      content: [{ type: 'text', text: JSON.stringify({ error: err.message }) }],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('LibraryJS MCP Server running on stdio');
}

main().catch((err) => {
  console.error('Fatal error in MCP server:', err);
  process.exit(1);
});
