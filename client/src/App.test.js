import {ASSETS,filterMarket,normalizeTickers} from './market';
test('filters favorites without mutating the original catalog',()=>{const original=ASSETS.map(a=>a.ticker);const rows=filterMarket(ASSETS,'bit','favorites',['BTC'],'price');expect(rows.map(r=>r.ticker)).toEqual(['BTC']);expect(ASSETS.map(a=>a.ticker)).toEqual(original)});
test('rejects an unusable upstream payload',()=>{expect(()=>normalizeTickers([{symbol:'BTCUSDT',lastPrice:'broken'}])).toThrow()});
