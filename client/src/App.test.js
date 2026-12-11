import {ASSETS,filterMarket,normalizeTickers,money} from './market';
test('includes the whole provider market instead of a fixed allowlist',()=>{expect(ASSETS.length).toBeGreaterThan(500);const rows=normalizeTickers([{symbol:'NEWCOINUSDT',lastPrice:'2',priceChangePercent:'1',quoteVolume:'5000'}]);expect(rows[0].ticker).toBe('NEWCOIN')});
test('filters favorites without mutating the original catalog',()=>{const original=ASSETS.map(a=>a.ticker);expect(filterMarket(ASSETS,'bit','favorites',['BTC'],'price').map(r=>r.ticker)).toEqual(['BTC']);expect(ASSETS.map(a=>a.ticker)).toEqual(original)});
test('rejects an unusable upstream payload',()=>{expect(()=>normalizeTickers([{symbol:'BTCUSDT',lastPrice:'broken'}])).toThrow()});

test('preserves the precision of low priced assets',()=>{expect(money(0.00000123)).toContain('0.00000123')});
