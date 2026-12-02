import { TestBed } from '@angular/core/testing';
import { OrderTimelineComponent } from './order-timeline';

describe('OrderTimelineComponent', () => {
  function render(status: string, events: { status: string; note: string; at: string }[]) {
    const fixture = TestBed.createComponent(OrderTimelineComponent);
    fixture.componentRef.setInput('status', status);
    fixture.componentRef.setInput('events', events);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('marks every step up to the current status as done', () => {
    const el = render('SHIPPED', [
      { status: 'PAID', note: 'Paid', at: '2026-12-01T10:00:00Z' },
      { status: 'SHIPPED', note: 'On its way', at: '2026-12-02T10:00:00Z' },
    ]);
    const done = el.querySelectorAll('li span.bg-brand-600');
    const total = el.querySelectorAll('li');
    expect(total.length).toBeGreaterThan(done.length);
    expect(done.length).toBeGreaterThanOrEqual(3);
  });

  it('shows a banner for cancelled orders', () => {
    const el = render('CANCELLED', [{ status: 'CANCELLED', note: 'Cancelled by customer', at: '2026-12-02T10:00:00Z' }]);
    expect(el.textContent).toContain('Cancelled by customer');
  });
});
