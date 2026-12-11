import { createDatabase } from '../src/db/database';
import { EventRepository } from '../src/repositories/eventRepository';
import { eventPayload } from './fixtures';

describe('EventRepository.takeSeats', () => {
  function repoWithEvent(seats: number) {
    const repo = new EventRepository(createDatabase(':memory:'));
    const event = repo.create(eventPayload({ seatsAvailable: seats }) as never);
    return { repo, id: event.id };
  }

  it('takes seats when enough are left', () => {
    const { repo, id } = repoWithEvent(5);
    expect(repo.takeSeats(id, 5)).toBe(true);
    expect(repo.findById(id)!.seatsAvailable).toBe(0);
  });

  it('refuses and changes nothing when too few are left (no overselling)', () => {
    const { repo, id } = repoWithEvent(5);
    repo.takeSeats(id, 4);

    expect(repo.takeSeats(id, 2)).toBe(false);
    expect(repo.findById(id)!.seatsAvailable).toBe(1);
  });
});
