import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import FlockCanvas from '../FlockCanvas.vue';

const stub2d = {
  clearRect: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
  fillStyle: '',
};

describe('FlockCanvas (FR-1, FR-2, FR-3, FR-9)', () => {
  let rafMock: ReturnType<typeof vi.fn>;
  let cancelMock: ReturnType<typeof vi.fn>;
  let getContextSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    // Do not auto-invoke the loop: record scheduling only.
    rafMock = vi.fn().mockReturnValue(1);
    cancelMock = vi.fn();
    vi.stubGlobal('requestAnimationFrame', rafMock);
    vi.stubGlobal('cancelAnimationFrame', cancelMock);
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
