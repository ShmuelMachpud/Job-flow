import type { Publication, PublicationInput, Publisher } from '../types/publications.types.ts'

export function getPublisher({ publishedByContactId, publishedBy }: Publication): Publisher | null {
  return publishedBy === null ? null : { id: publishedByContactId, name: publishedBy }
}

export function toPublisherInput(
  publisher: Publisher | null,
): Pick<PublicationInput, 'publishedByContactId' | 'publishedBy'> {
  return {
    publishedByContactId: publisher?.id ?? null,
    publishedBy: publisher?.name ?? null,
  }
}
