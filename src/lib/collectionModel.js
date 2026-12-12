/**
 * Modelo de agrupamento de músicas no Cantavi.
 *
 * - derived: metadados da ficha (autor, álbum, ano) — só leitura, sem armazenar lista
 * - personal: minhas listas do usuário (localStorage por comunidade)
 * - community: listas curadas pelo admin (localStorage até publicar na API)
 */

export const COLLECTION_KIND = {
  derived: "derived",
  personal: "personal",
  community: "community",
};

export const DERIVED_METADATA_FIELDS = ["autor", "album", "ano"];