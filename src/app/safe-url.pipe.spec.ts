import { SafeUrlPipe } from './safe-url.pipe';

describe('SafeUrlPipe', () => {
  it('create an instance', () => {
    const sanitizerMock = { bypassSecurityTrustResourceUrl: (url: string) => url } as any;
    const pipe = new SafeUrlPipe(sanitizerMock);
    expect(pipe).toBeTruthy();
  });
});
