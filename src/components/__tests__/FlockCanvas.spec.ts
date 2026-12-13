import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils';
import FlockCanvas from '../FlockCanvas.vue';

function makeStub2d() {
  return {
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    fillStyle: '',
  };
}

describe('FlockCanvas (FR-1, FR-2, FR-3, FR-9)', () => {
  let stub2d: ReturnType<typeof makeStub2d>;

  let rafMock: ReturnType<typeof vi.fn>;
  let cancelMock: ReturnType<typeof vi.fn>;
  let getContextSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    // Do not auto-invoke the loop: record scheduling only.
    rafMock = vi.fn().mockReturnValue(1);
    cancelMock = vi.fn();
    vi.stubGlobal('requestAnimationFrame', rafMock);
    vi.stubGlobal('cancelAnimationFrame', cancelMock);
    stub2d = makeStub2d();
    getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(stub2d as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => {
    getContextSpy.mockRestore();
    vi.unstubAllGlobals();
  });

  it('renders a 900×600 canvas with an accessible label', () => {
    const wrapper = mount(FlockCanvas);
    const canvas = wrapper.find('canvas');
    expect(canvas.exists()).toBe(true);
    expect(canvas.attributes('width')).toBe('900');
    expect(canvas.attributes('height')).toBe('600');
    expect(canvas.attributes('aria-label')).toBe('Flock simulation');
  });

  it('starts the animation loop on mount', () => {
    mount(FlockCanvas);
    expect(rafMock).toHaveBeenCalled();
  });

  it('cancels the animation loop on unmount', () => {
    const wrapper = mount(FlockCanvas);
    wrapper.unmount();
    expect(cancelMock).toHaveBeenCalled();
  });

  it('does not schedule a new frame after unmount', () => {
    const wrapper = mount(FlockCanvas);
    const scheduled = rafMock.mock.calls.length;
    wrapper.unmount();
    expect(rafMock.mock.calls.length).toBe(scheduled);
  });
});

describe('FlockCanvas CR-1 (live ball-count slider)', () => {
  let rafMock: ReturnType<typeof vi.fn>;
  let stub2d: ReturnType<typeof makeStub2d>;
  let getContextSpy: ReturnType<typeof vi.spyOn>;

  async function mountWithSlider() {
    rafMock = vi.fn().mockReturnValue(1);
    vi.stubGlobal('requestAnimationFrame', rafMock);
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    stub2d = makeStub2d();
    getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(stub2d as unknown as CanvasRenderingContext2D);
    const wrapper = await mount(FlockCanvas);
    const slider = wrapper.find<HTMLInputElement>('input[type="range"]');
    return { wrapper, slider };
  }

  async function setSlider(slider: VueWrapper | DOMWrapper<Element>, value: number) {
    await slider.setValue(String(value));
    await slider.trigger('input');
  }

  afterEach(() => {
    getContextSpy?.mockRestore();
    vi.unstubAllGlobals();
  });

  it('renders a labelled slider with bounds 1..500 and initial value 100', async () => {
    const { wrapper, slider } = await mountWithSlider();
    expect(slider.exists()).toBe(true);
    expect(slider.attributes('min')).toBe('1');
    expect(slider.attributes('max')).toBe('500');
    expect(slider.attributes('step')).toBe('1');
    expect(slider.attributes('value')).toBe('100');
    // Accessible name: aria-label and/or an associated <label for="…">
    const id = slider.attributes('id');
    const labelled =
      slider.attributes('aria-label') !== undefined ||
      wrapper.findAll('label').some((l) => l.attributes('for') === id);
    expect(labelled).toBe(true);
  });

  it('reduces the ball count live without restarting the RAF loop', async () => {
    const { wrapper, slider } = await mountWithSlider();
    const arcsAfterMount = stub2d.arc.mock.calls.length;
    expect(arcsAfterMount).toBe(100);
    const scheduled = rafMock.mock.calls.length;

    await setSlider(slider, 30);

    expect(stub2d.arc.mock.calls.length).toBe(arcsAfterMount + 30);
    expect(wrapper.find('input[type="range"]').attributes('value')).toBe('30');
    expect(rafMock.mock.calls.length).toBe(scheduled); // loop untouched
  });

  it('increases the ball count live without restarting the RAF loop', async () => {
    const { slider } = await mountWithSlider();
    const arcsAfterMount = stub2d.arc.mock.calls.length;

    await setSlider(slider, 250);

    expect(stub2d.arc.mock.calls.length).toBe(arcsAfterMount + 250);
  });

  it('clamps the ball count to the slider bounds', async () => {
    const { slider } = await mountWithSlider();
    const arcsAfterMount = stub2d.arc.mock.calls.length;

    await setSlider(slider, 1);

    expect(stub2d.arc.mock.calls.length).toBe(arcsAfterMount + 1);
  });
});
