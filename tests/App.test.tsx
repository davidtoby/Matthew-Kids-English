import React from 'react';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import App from '../src/App';
let state:any;
beforeEach(()=>{state={version:1,seen:[],results:[],volume:.8,voice:'shelley'};window.learning={read:vi.fn(async()=>state),update:vi.fn(async op=>{if(op.type==='clear')state={...state,seen:[],results:[],voice:'shelley'};if(op.type==='voice')state={...state,voice:op.value};return state;})};vi.spyOn(Math,'random').mockReturnValue(.999);vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue();vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{});});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
it('opens the personal home without automatically playing audio',async()=>{render(<App/>);await screen.findByText('Matthew!');expect(screen.getByAltText('本机设置的欢迎照片')).toBeTruthy();expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();expect(screen.getAllByText('Let’s go →')).toHaveLength(9);});
it('explores, retries a wrong answer, accepts the right answer and allows exit',async()=>{render(<App/>);await screen.findByText('Matthew!');fireEvent.click(screen.getByText('Hello, nursery!'));fireEvent.click(screen.getByText('Listen & find ▶'));fireEvent.click(screen.getByRole('button',{name:'Come here.'}));await screen.findByText(/再听一次/);fireEvent.click(screen.getByRole('button',{name:'Hello.'}));await screen.findByText('Lovely! ✨');fireEvent.click(screen.getByText('Next →'));expect(screen.getByText(/2 \/ 5/)).toBeTruthy();fireEvent.click(screen.getByText('← Back to explore'));expect(screen.getByText('Listen & find ▶')).toBeTruthy();});
it('requires confirmation before clearing records',async()=>{render(<App/>);await screen.findByText('Matthew!');fireEvent.click(screen.getByText('家长空间 ↗'));fireEvent.click(screen.getByText('清除本地记录'));expect(window.learning!.update).not.toHaveBeenCalled();fireEvent.click(screen.getByText('确定清除'));expect(window.learning!.update).toHaveBeenCalledWith({type:'clear'});});

it('selects, persists and previews voices without recording exposure',async()=>{
 render(<App/>);await screen.findByText('Matthew!');fireEvent.click(screen.getByText('家长空间 ↗'));
 const select=screen.getByLabelText('朗读声音') as HTMLSelectElement;expect(select.value).toBe('shelley');
 fireEvent.click(screen.getByText('🔊 试听 Hello'));
 await vi.waitFor(()=>expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1));
 expect((HTMLMediaElement.prototype.play as any).mock.instances[0].src).toContain('/audio/shelley/hello.wav');
 expect(window.learning!.update).not.toHaveBeenCalled();
 fireEvent.change(select,{target:{value:'flo'}});await vi.waitFor(()=>expect(select.value).toBe('flo'));
 expect(window.learning!.update).toHaveBeenCalledWith({type:'voice',value:'flo'});
 expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
 fireEvent.click(screen.getByText('🔊 试听 Hello'));
 await vi.waitFor(()=>expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2));
 expect((HTMLMediaElement.prototype.play as any).mock.instances[1].src).toContain('/audio/flo/hello.wav');
 fireEvent.click(screen.getByText('← Home'));fireEvent.click(screen.getByText('Hello, nursery!'));fireEvent.click(screen.getByText('Hello.'));
 await vi.waitFor(()=>expect(window.learning!.update).toHaveBeenCalledWith({type:'seen',id:'hello'}));
 expect((HTMLMediaElement.prototype.play as any).mock.instances[2].src).toContain('/audio/flo/hello.wav');
});

it('shows the real nursery timeline and keeps toilet requests directly accessible',async()=>{
 render(<App/>);await screen.findByText('Matthew!');
 const titles=['Hello, nursery!','Sing & warm up','Go to the garden','Time to play','Fruit & coffee time','Tidy-up time','Story time','Lunch time','Time to go home'];
 const cards=screen.getAllByText('Let’s go →').map(el=>el.closest('button')!.textContent!);
 titles.forEach((title,i)=>expect(cards[i]).toContain(title));
 fireEvent.click(screen.getByRole('button',{name:/I need a wee, please/}));
 await vi.waitFor(()=>expect(window.learning!.update).toHaveBeenCalledWith({type:'seen',id:'wee'}));
 fireEvent.click(screen.getByRole('button',{name:/I need a poo, please/}));
 await vi.waitFor(()=>expect(window.learning!.update).toHaveBeenCalledWith({type:'seen',id:'poo'}));
 fireEvent.click(screen.getByText('Practise with my teacher →'));
 expect(screen.getByRole('heading',{name:/Tell my teacher/})).toBeTruthy();expect(screen.getByText('I need a wee, please.')).toBeTruthy();expect(screen.getByText('I need a poo, please.')).toBeTruthy();
});
it('practises later timeline scenes without mixing their pictures with arrival content',async()=>{
 render(<App/>);await screen.findByText('Matthew!');fireEvent.click(screen.getByText('Story time'));
 fireEvent.click(screen.getByText('Listen & find ▶'));expect(screen.getByRole('button',{name:'Story time.'})).toBeTruthy();expect(screen.queryByRole('button',{name:'Hello.'})).toBeNull();
});

it('renders Fruit & coffee time with italic coffee time on the home card and scene heading',async()=>{
 render(<App/>);await screen.findByText('Matthew!');
 const coffee=screen.getByText('coffee time',{exact:true});expect(coffee.tagName).toBe('EM');
 const card=coffee.closest('button')!;expect(card.textContent).toContain('Fruit & coffee time');
 fireEvent.click(card);
 const heading=screen.getByRole('heading',{name:/Fruit & coffee time/});expect(heading.querySelector('em')?.textContent).toBe('coffee time');
 expect(screen.getByText('Coffee time.')).toBeTruthy();
});

it('offers Marin Sincere and uses its own audio files after selection',async()=>{
 render(<App/>);await screen.findByText('Matthew!');fireEvent.click(screen.getByText('家长空间 ↗'));
 const select=screen.getByLabelText('朗读声音') as HTMLSelectElement;
 expect(screen.getByRole('option',{name:'OpenAI Marin · Sincere 女声'})).toBeTruthy();
 fireEvent.change(select,{target:{value:'openai-marin'}});await vi.waitFor(()=>expect(select.value).toBe('openai-marin'));
 expect(window.learning!.update).toHaveBeenCalledWith({type:'voice',value:'openai-marin'});
 fireEvent.click(screen.getByText('🔊 试听 Hello'));
 await vi.waitFor(()=>expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1));
 expect((HTMLMediaElement.prototype.play as any).mock.instances[0].src).toContain('/audio/openai-marin/hello.wav');
 expect((window.learning!.update as any).mock.calls.some(([op]:any[])=>op.type==='seen')).toBe(false);
});

it('uses the generic welcome picture when no local photo is available',async()=>{
 render(<App/>);await screen.findByText('Matthew!');
 const local=screen.getByAltText('本机设置的欢迎照片');expect(local.getAttribute('src')).toBe('./local-photo');
 fireEvent.error(local);expect(screen.getByAltText('欢迎乘坐英语小火车').getAttribute('src')).toBe('./images/welcome.svg');
 expect(screen.getAllByText('Let’s go →')).toHaveLength(9);
});
