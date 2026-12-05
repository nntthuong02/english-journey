$ErrorActionPreference = 'Stop'
$base = Split-Path $PSScriptRoot -Parent
$core = Get-Content -Raw -Encoding utf8 (Join-Path $base 'words.json') | ConvertFrom-Json
$coreIds = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
foreach ($w in $core) { [void]$coreIds.Add($w.id) }
$groups = @(
  @{ name='number'; topic='t02'; level=2; pos='number'; kind='none'; rows=@'
twenty-one|hai mươi mốt|/ˌtwen.ti ˈwʌn/|twen,ty,one|Twenty-one birds sit in the tree.|Có hai mươi mốt con chim đậu trên cây.
twenty-two|hai mươi hai|/ˌtwen.ti ˈtuː/|twen,ty,two|I count twenty-two red blocks.|Mình đếm được hai mươi hai khối xếp hình màu đỏ.
twenty-three|hai mươi ba|/ˌtwen.ti ˈθriː/|twen,ty,three|There are twenty-three stars on my card.|Có hai mươi ba ngôi sao trên tấm thẻ của mình.
twenty-four|hai mươi bốn|/ˌtwen.ti ˈfɔːr/|twen,ty,four|The class has twenty-four chairs.|Lớp học có hai mươi bốn cái ghế.
twenty-five|hai mươi lăm|/ˌtwen.ti ˈfaɪv/|twen,ty,five|We see twenty-five fish in the pond.|Chúng mình nhìn thấy hai mươi lăm con cá trong ao.
twenty-six|hai mươi sáu|/ˌtwen.ti ˈsɪks/|twen,ty,six|The box holds twenty-six crayons.|Chiếc hộp đựng hai mươi sáu bút sáp màu.
twenty-seven|hai mươi bảy|/ˌtwen.ti ˈsev.ən/|twen,ty,sev,en|I found twenty-seven shells at the beach.|Mình tìm được hai mươi bảy vỏ sò ở bãi biển.
twenty-eight|hai mươi tám|/ˌtwen.ti ˈeɪt/|twen,ty,eight|Twenty-eight children are in the hall.|Có hai mươi tám bạn nhỏ trong hội trường.
twenty-nine|hai mươi chín|/ˌtwen.ti ˈnaɪn/|twen,ty,nine|Dad plants twenty-nine seeds.|Bố gieo hai mươi chín hạt giống.
thirty|ba mươi|/ˈθɝː.ti/|thir,ty|I read for thirty minutes.|Mình đọc sách trong ba mươi phút.
forty|bốn mươi|/ˈfɔːr.ti/|for,ty|Grandpa has forty old photos.|Ông có bốn mươi bức ảnh cũ.
fifty|năm mươi|/ˈfɪf.ti/|fif,ty|The jar has fifty buttons.|Chiếc lọ có năm mươi chiếc cúc áo.
sixty|sáu mươi|/ˈsɪk.sti/|six,ty|A minute has sixty seconds.|Một phút có sáu mươi giây.
seventy|bảy mươi|/ˈsev.ən.ti/|sev,en,ty|We picked seventy small leaves.|Chúng mình nhặt bảy mươi chiếc lá nhỏ.
eighty|tám mươi|/ˈeɪ.ti/|eigh,ty|The puzzle has eighty pieces.|Bộ xếp hình có tám mươi mảnh.
ninety|chín mươi|/ˈnaɪn.ti/|nine,ty|The book has ninety pages.|Quyển sách có chín mươi trang.
hundred|một trăm|/ˈhʌn.drəd/|hun,dred|Our school has a hundred trees.|Trường mình có một trăm cây xanh.
first|thứ nhất|/fɝːst/|first|Lily is first in the line.|Lily đứng đầu hàng.
second|thứ hai|/ˈsek.ənd/|sec,ond|Ben sits in the second row.|Ben ngồi ở hàng thứ hai.
third|thứ ba|/θɝːd/|third|The third cup is blue.|Chiếc cốc thứ ba màu xanh dương.
fourth|thứ tư|/fɔːrθ/|fourth|Turn to the fourth page.|Hãy mở trang thứ tư.
fifth|thứ năm|/fɪfθ/|fifth|My name is fifth on the list.|Tên mình đứng thứ năm trong danh sách.
sixth|thứ sáu|/sɪksθ/|sixth|The sixth kite is yellow.|Con diều thứ sáu màu vàng.
seventh|thứ bảy|/ˈsev.ənθ/|sev,enth|The seventh flower is pink.|Bông hoa thứ bảy màu hồng.
eighth|thứ tám|/eɪtθ/|eighth|This is my eighth sticker.|Đây là hình dán thứ tám của mình.
'@ },
  @{ name='time'; topic='t21'; level=2; pos='noun'; kind='none'; rows=@'
Monday|thứ Hai|/ˈmʌn.deɪ/|Mon,day|We have music on Monday.|Chúng mình học nhạc vào thứ Hai.
Tuesday|thứ Ba|/ˈtuːz.deɪ/|Tues,day|I go swimming on Tuesday.|Mình đi bơi vào thứ Ba.
Wednesday|thứ Tư|/ˈwenz.deɪ/|Wednes,day|Wednesday is our library day.|Thứ Tư là ngày chúng mình đến thư viện.
Thursday|thứ Năm|/ˈθɝːz.deɪ/|Thurs,day|We draw animals on Thursday.|Chúng mình vẽ con vật vào thứ Năm.
Friday|thứ Sáu|/ˈfraɪ.deɪ/|Fri,day|Dad picks me up on Friday.|Bố đón mình vào thứ Sáu.
Saturday|thứ Bảy|/ˈsæt̬.ɚ.deɪ/|Sat,ur,day|I visit Grandma on Saturday.|Mình thăm bà vào thứ Bảy.
Sunday|Chủ nhật|/ˈsʌn.deɪ/|Sun,day|Our family cooks together on Sunday.|Gia đình mình cùng nấu ăn vào Chủ nhật.
January|tháng Một|/ˈdʒæn.ju.er.i/|Jan,u,ar,y|January is the first month.|Tháng Một là tháng đầu tiên.
February|tháng Hai|/ˈfeb.ruː.er.i/|Feb,ru,ar,y|My birthday is in February.|Sinh nhật mình vào tháng Hai.
March|tháng Ba|/mɑːrtʃ/|March|Flowers bloom in March.|Hoa nở vào tháng Ba.
April|tháng Tư|/ˈeɪ.prəl/|A,pril|We plant beans in April.|Chúng mình trồng đậu vào tháng Tư.
May|tháng Năm|/meɪ/|May|May has many sunny days.|Tháng Năm có nhiều ngày nắng.
June|tháng Sáu|/dʒuːn/|June|School ends in June.|Năm học kết thúc vào tháng Sáu.
July|tháng Bảy|/dʒuˈlaɪ/|Ju,ly|I make a sandcastle in July.|Mình xây lâu đài cát vào tháng Bảy.
August|tháng Tám|/ˈɑː.ɡəst/|Au,gust|We visit the farm in August.|Chúng mình thăm nông trại vào tháng Tám.
September|tháng Chín|/sepˈtem.bɚ/|Sep,tem,ber|Our new class starts in September.|Lớp mới của chúng mình bắt đầu vào tháng Chín.
October|tháng Mười|/ɑːkˈtoʊ.bɚ/|Oc,to,ber|The leaves turn yellow in October.|Lá chuyển màu vàng vào tháng Mười.
November|tháng Mười Một|/noʊˈvem.bɚ/|No,vem,ber|It is cool in November.|Thời tiết mát vào tháng Mười Một.
December|tháng Mười Hai|/dɪˈsem.bɚ/|De,cem,ber|December is the last month.|Tháng Mười Hai là tháng cuối cùng.
week|tuần|/wiːk/|week|A week has seven days.|Một tuần có bảy ngày.
month|tháng|/mʌnθ/|month|This month has thirty days.|Tháng này có ba mươi ngày.
year|năm|/jɪr/|year|A year has twelve months.|Một năm có mười hai tháng.
hour|giờ|/aʊ.ɚ/|hour|The trip takes one hour.|Chuyến đi mất một giờ.
minute|phút|/ˈmɪn.ɪt/|min,ute|Wait one minute, please.|Hãy đợi một phút nhé.
calendar|lịch|/ˈkæl.ən.dɚ/|cal,en,dar|Mom marks the date on the calendar.|Mẹ đánh dấu ngày trên lịch.
'@ },
  @{ name='animal'; topic='t11'; level=2; pos='noun'; kind='object'; rows=@'
octopus|bạch tuộc|/ˈɑːk.tə.pəs/|oc,to,pus|An octopus has eight arms.|Một con bạch tuộc có tám xúc tu.
crab|cua|/kræb/|crab|A red crab walks sideways.|Một con cua đỏ đi ngang.
seahorse|cá ngựa|/ˈsiː.hɔːrs/|sea,horse|A seahorse swims near the coral.|Một con cá ngựa bơi gần rạn san hô.
jellyfish|sứa|/ˈdʒel.i.fɪʃ/|jel,ly,fish|The jellyfish floats in the sea.|Con sứa trôi trong biển.
starfish|sao biển|/ˈstɑːr.fɪʃ/|star,fish|We see a starfish on the sand.|Chúng mình thấy một con sao biển trên cát.
seal|hải cẩu|/siːl/|seal|The seal rests on a rock.|Con hải cẩu nằm nghỉ trên tảng đá.
walrus|hải mã|/ˈwɔːl.rəs/|wal,rus|A walrus has long tusks.|Con hải mã có đôi ngà dài.
clam|nghêu|/klæm/|clam|The clam closes its shell.|Con nghêu khép vỏ lại.
lobster|tôm hùm|/ˈlɑːb.stɚ/|lob,ster|The lobster has two big claws.|Con tôm hùm có hai càng lớn.
shrimp|tôm|/ʃrɪmp/|shrimp|A shrimp hides under a stone.|Một con tôm nấp dưới hòn đá.
ant|kiến|/ænt/|ant|An ant carries a crumb.|Một con kiến tha mẩu bánh vụn.
ladybug|bọ rùa|/ˈleɪ.di.bʌɡ/|la,dy,bug|A ladybug lands on the leaf.|Một con bọ rùa đậu trên chiếc lá.
spider|nhện|/ˈspaɪ.dɚ/|spi,der|The spider makes a web.|Con nhện giăng tơ.
grasshopper|châu chấu|/ˈɡræsˌhɑː.pɚ/|grass,hop,per|A grasshopper jumps over the grass.|Một con châu chấu nhảy qua bụi cỏ.
dragonfly|chuồn chuồn|/ˈdræɡ.ən.flaɪ/|drag,on,fly|The dragonfly flies above the pond.|Con chuồn chuồn bay trên mặt ao.
beetle|bọ cánh cứng|/ˈbiː.t̬əl/|bee,tle|A beetle crawls along the path.|Một con bọ cánh cứng bò dọc lối đi.
mosquito|muỗi|/məˈskiː.t̬oʊ/|mos,qui,to|A mosquito buzzes by my ear.|Một con muỗi vo ve bên tai mình.
housefly|ruồi nhà|/ˈhaʊs.flaɪ/|house,fly|A housefly sits on the window.|Một con ruồi nhà đậu trên cửa sổ.
caterpillar|sâu bướm|/ˈkæt̬.ɚˌpɪl.ɚ/|cat,er,pil,lar|The caterpillar eats a green leaf.|Con sâu bướm ăn một chiếc lá xanh.
snail|ốc sên|/sneɪl/|snail|The snail moves slowly after rain.|Con ốc sên bò chậm sau cơn mưa.
worm|giun|/wɝːm/|worm|A worm lives in the soil.|Một con giun sống trong đất.
bat|dơi|/bæt/|bat|A bat sleeps upside down.|Một con dơi ngủ treo ngược.
eagle|đại bàng|/ˈiː.ɡəl/|ea,gle|The eagle flies high in the sky.|Con đại bàng bay cao trên trời.
ostrich|đà điểu|/ˈɑː.strɪtʃ/|os,trich|The ostrich runs very fast.|Con đà điểu chạy rất nhanh.
peacock|công|/ˈpiː.kɑːk/|pea,cock|The peacock opens its colorful tail.|Con công xòe chiếc đuôi sặc sỡ.
turkey|gà tây|/ˈtɝː.ki/|tur,key|A turkey walks around the farm.|Một con gà tây đi quanh nông trại.
camel|lạc đà|/ˈkæm.əl/|cam,el|The camel walks across the desert.|Con lạc đà đi qua sa mạc.
rhino|tê giác|/ˈraɪ.noʊ/|rhi,no|A rhino has a horn on its nose.|Con tê giác có sừng trên mũi.
cheetah|báo săn|/ˈtʃiː.t̬ə/|chee,tah|The cheetah runs across the grassland.|Con báo săn chạy qua đồng cỏ.
flamingo|hồng hạc|/fləˈmɪŋ.ɡoʊ/|fla,min,go|A flamingo stands on one leg.|Con hồng hạc đứng bằng một chân.
'@ },
  @{ name='food'; topic='t13'; level=2; pos='noun'; kind='object'; rows=@'
onion|hành tây|/ˈʌn.jən/|on,ion|Mom cuts an onion for soup.|Mẹ thái một củ hành tây để nấu súp.
cabbage|bắp cải|/ˈkæb.ɪdʒ/|cab,bage|The cabbage has many green leaves.|Bắp cải có nhiều lá xanh.
beans|đậu|/biːnz/|beans|I put beans in my salad.|Mình cho đậu vào món salad.
yogurt|sữa chua|/ˈjoʊ.ɡɚt/|yo,gurt|My snack is plain yogurt.|Bữa ăn nhẹ của mình là sữa chua nguyên vị.
peas|đậu Hà Lan|/piːz/|peas|The peas are round and green.|Đậu Hà Lan tròn và xanh.
broccoli|bông cải xanh|/ˈbrɑː.kə.li/|broc,co,li|I steam broccoli for lunch.|Mình hấp bông cải xanh cho bữa trưa.
cucumber|dưa leo|/ˈkjuː.kʌm.bɚ/|cu,cum,ber|The cucumber is cool and crunchy.|Quả dưa leo mát và giòn.
pumpkin|bí đỏ|/ˈpʌmp.kɪn/|pump,kin|Grandma makes pumpkin soup.|Bà nấu súp bí đỏ.
garlic|tỏi|/ˈɡɑːr.lɪk/|gar,lic|Dad adds garlic to the noodles.|Bố cho tỏi vào mì.
lettuce|rau xà lách|/ˈlet̬.ɪs/|let,tuce|A lettuce leaf goes in my sandwich.|Một lá xà lách được cho vào bánh mì kẹp của mình.
mushroom|nấm|/ˈmʌʃ.ruːm/|mush,room|We find a mushroom by the tree.|Chúng mình tìm thấy một cây nấm bên gốc cây.
spinach|rau chân vịt|/ˈspɪn.ɪtʃ/|spin,ach|The spinach is fresh today.|Rau chân vịt hôm nay rất tươi.
celery|cần tây|/ˈsel.ɚ.i/|cel,er,y|I dip celery in cheese sauce.|Mình chấm cần tây vào sốt phô mai.
pepper|ớt chuông|/ˈpep.ɚ/|pep,per|The yellow pepper is sweet.|Quả ớt chuông vàng có vị ngọt.
radish|củ cải đỏ|/ˈræd.ɪʃ/|rad,ish|A small radish grows under the soil.|Một củ cải đỏ nhỏ mọc dưới đất.
beet|củ dền|/biːt/|beet|The beet makes my soup purple.|Củ dền làm súp của mình có màu tím.
plum|quả mận|/plʌm/|plum|The ripe plum is juicy.|Quả mận chín mọng nước.
lime|quả chanh xanh|/laɪm/|lime|We squeeze a lime into the water.|Chúng mình vắt chanh xanh vào nước.
apricot|quả mơ|/ˈeɪ.prɪ.kɑːt/|ap,ri,cot|An apricot has one hard pit.|Một quả mơ có một hạt cứng.
fig|quả sung|/fɪɡ/|fig|The fig is soft inside.|Quả sung mềm ở bên trong.
date|quả chà là|/deɪt/|date|A date tastes very sweet.|Quả chà là có vị rất ngọt.
blueberry|quả việt quất|/ˈbluːˌber.i/|blue,ber,ry|I add blueberries to my cereal.|Mình cho việt quất vào ngũ cốc.
raspberry|quả mâm xôi đỏ|/ˈræzˌber.i/|rasp,ber,ry|A raspberry sits on the cake.|Một quả mâm xôi đỏ nằm trên bánh.
guava|quả ổi|/ˈɡwɑː.və/|gua,va|I eat a slice of guava.|Mình ăn một miếng ổi.
avocado|quả bơ|/ˌæv.əˈkɑː.doʊ/|av,o,ca,do|The avocado has a large seed.|Quả bơ có hạt lớn.
olive|quả ô liu|/ˈɑː.lɪv/|ol,ive|There is an olive on my pizza.|Có một quả ô liu trên bánh pizza của mình.
popcorn|bắp rang|/ˈpɑːp.kɔːrn/|pop,corn|We share popcorn at the movie theater.|Chúng mình chia nhau bắp rang ở rạp phim.
cracker|bánh quy giòn|/ˈkræk.ɚ/|crack,er|I eat a cracker with cheese.|Mình ăn bánh quy giòn cùng phô mai.
oatmeal|cháo yến mạch|/ˈoʊt.miːl/|oat,meal|Warm oatmeal is my breakfast.|Cháo yến mạch ấm là bữa sáng của mình.
smoothie|sinh tố|/ˈsmuː.ði/|smooth,ie|Dad makes a mango smoothie.|Bố làm sinh tố xoài.
'@ },
  @{ name='home'; topic='t15'; level=2; pos='noun'; kind='object'; rows=@'
spoon|thìa|/spuːn/|spoon|I use a spoon for soup.|Mình dùng thìa để ăn súp.
fork|nĩa|/fɔːrk/|fork|A fork is next to my plate.|Một chiếc nĩa ở cạnh đĩa của mình.
bowl|bát|/boʊl/|bowl|The bowl is full of rice.|Bát đầy cơm.
cup|cốc|/kʌp/|cup|My cup has a yellow handle.|Cốc của mình có quai màu vàng.
plate|đĩa|/pleɪt/|plate|The plate holds three cookies.|Chiếc đĩa đựng ba chiếc bánh quy.
towel|khăn lau|/ˈtaʊ.əl/|tow,el|I dry my hands with a towel.|Mình lau khô tay bằng khăn.
knife|dao|/naɪf/|knife|Dad uses a knife to cut the apple.|Bố dùng dao cắt quả táo.
chopsticks|đũa|/ˈtʃɑːp.stɪks/|chop,sticks|I eat noodles with chopsticks.|Mình ăn mì bằng đũa.
pot|nồi|/pɑːt/|pot|The pot is on the stove.|Cái nồi ở trên bếp.
pan|chảo|/pæn/|pan|Mom cooks an egg in the pan.|Mẹ chiên trứng trong chảo.
stove|bếp nấu|/stoʊv/|stove|The stove is hot, so I stay back.|Bếp đang nóng nên mình đứng xa.
oven|lò nướng|/ˈʌv.ən/|ov,en|The cake is baking in the oven.|Bánh đang nướng trong lò.
kettle|ấm đun nước|/ˈket̬.əl/|ket,tle|The kettle is full of water.|Ấm đun đầy nước.
teapot|ấm trà|/ˈtiː.pɑːt/|tea,pot|Grandma puts tea in the teapot.|Bà cho trà vào ấm trà.
bottle|chai|/ˈbɑː.t̬əl/|bot,tle|My water bottle fits in my bag.|Chai nước của mình vừa trong cặp.
jar|lọ|/dʒɑːr/|jar|The jar holds colorful buttons.|Chiếc lọ đựng những chiếc cúc nhiều màu.
lid|nắp|/lɪd/|lid|Put the lid on the jar.|Đậy nắp lên chiếc lọ.
tray|khay|/treɪ/|tray|I carry the cups on a tray.|Mình bê những chiếc cốc trên khay.
apron|tạp dề|/ˈeɪ.prən/|a,pron|Mom wears an apron when she cooks.|Mẹ đeo tạp dề khi nấu ăn.
soap|xà phòng|/soʊp/|soap|I wash my hands with soap.|Mình rửa tay bằng xà phòng.
toothbrush|bàn chải đánh răng|/ˈtuːθ.brʌʃ/|tooth,brush|My toothbrush has blue bristles.|Bàn chải của mình có lông màu xanh dương.
toothpaste|kem đánh răng|/ˈtuːθ.peɪst/|tooth,paste|I put toothpaste on my brush.|Mình cho kem đánh răng lên bàn chải.
comb|lược|/koʊm/|comb|I use a comb after my bath.|Mình dùng lược sau khi tắm.
brush|bàn chải|/brʌʃ/|brush|This brush cleans my shoes.|Chiếc bàn chải này làm sạch giày của mình.
broom|chổi|/bruːm/|broom|Dad sweeps the floor with a broom.|Bố quét sàn bằng chổi.
bucket|xô|/ˈbʌk.ɪt/|buck,et|I fill the bucket with water.|Mình đổ đầy nước vào xô.
curtain|rèm cửa|/ˈkɝː.tən/|cur,tain|The curtain covers the window.|Rèm che cửa sổ.
rug|thảm nhỏ|/rʌɡ/|rug|Our cat sleeps on the rug.|Con mèo nhà mình ngủ trên tấm thảm.
drawer|ngăn kéo|/drɔːr/|draw,er|My socks are in the drawer.|Tất của mình ở trong ngăn kéo.
closet|tủ quần áo|/ˈklɑː.zɪt/|clos,et|I hang my coat in the closet.|Mình treo áo khoác trong tủ quần áo.
'@ },
  @{ name='nature'; topic='t17'; level=2; pos='noun'; kind='object'; rows=@'
river|sông|/ˈrɪv.ɚ/|riv,er|The river flows past our village.|Dòng sông chảy qua làng mình.
mountain|núi|/ˈmaʊn.tən/|moun,tain|A tall mountain stands behind the farm.|Một ngọn núi cao ở sau nông trại.
sky|bầu trời|/skaɪ/|sky|The sky is blue this morning.|Bầu trời sáng nay màu xanh.
tree|cây|/triː/|tree|A bird builds a nest in the tree.|Một con chim làm tổ trên cây.
flower|hoa|/ˈflaʊ.ɚ/|flow,er|I give Mom a yellow flower.|Mình tặng mẹ một bông hoa vàng.
sea|biển|/siː/|sea|The sea looks calm today.|Hôm nay biển trông yên ả.
lake|hồ|/leɪk/|lake|Ducks swim across the lake.|Những con vịt bơi qua hồ.
pond|ao|/pɑːnd/|pond|A frog jumps into the pond.|Một con ếch nhảy xuống ao.
waterfall|thác nước|/ˈwɔː.t̬ɚ.fɑːl/|wa,ter,fall|The waterfall splashes on the rocks.|Thác nước đổ xuống những tảng đá.
hill|đồi|/hɪl/|hill|We climb the small hill.|Chúng mình leo lên ngọn đồi nhỏ.
valley|thung lũng|/ˈvæl.i/|val,ley|A river runs through the valley.|Một dòng sông chảy qua thung lũng.
island|đảo|/ˈaɪ.lənd/|is,land|A boat takes us to the island.|Một chiếc thuyền đưa chúng mình ra đảo.
forest|rừng|/ˈfɔːr.ɪst/|for,est|Many animals live in the forest.|Nhiều con vật sống trong rừng.
desert|sa mạc|/ˈdez.ɚt/|des,ert|The desert has very little rain.|Sa mạc có rất ít mưa.
grass|cỏ|/ɡræs/|grass|The grass feels soft under my feet.|Cỏ mềm dưới chân mình.
leaf|lá cây|/liːf/|leaf|A red leaf falls onto my hand.|Một chiếc lá đỏ rơi vào tay mình.
branch|cành cây|/bræntʃ/|branch|The monkey sits on a branch.|Con khỉ ngồi trên một cành cây.
root|rễ cây|/ruːt/|root|The root takes water from the soil.|Rễ cây hút nước từ đất.
stone|hòn đá|/stoʊn/|stone|I find a smooth stone by the river.|Mình tìm thấy một hòn đá nhẵn bên sông.
soil|đất trồng|/sɔɪl/|soil|We put seeds in the soil.|Chúng mình gieo hạt vào đất.
'@ },
  @{ name='school'; topic='t05'; level=2; pos='noun'; kind='object'; rows=@'
math|môn toán|/mæθ/|math|We count shapes in math.|Chúng mình đếm hình trong giờ toán.
art|môn mỹ thuật|/ɑːrt/|art|I paint a tree in art.|Mình vẽ một cái cây trong giờ mỹ thuật.
music|môn âm nhạc|/ˈmjuː.zɪk/|mu,sic|We sing together in music.|Chúng mình cùng hát trong giờ âm nhạc.
physical education|môn thể dục|/ˈfɪz.ɪ.kəl ˌedʒ.əˈkeɪ.ʃən/|phys,i,cal,ed,u,ca,tion|We play ball in physical education.|Chúng mình chơi bóng trong giờ thể dục.
English|môn tiếng Anh|/ˈɪŋ.ɡlɪʃ/|Eng,lish|I learn a new word in English.|Mình học một từ mới trong giờ tiếng Anh.
science|môn khoa học|/ˈsaɪ.əns/|sci,ence|We watch seeds grow in science.|Chúng mình quan sát hạt nảy mầm trong giờ khoa học.
history|môn lịch sử|/ˈhɪs.tə.ri/|his,to,ry|We look at old pictures in history.|Chúng mình xem ảnh xưa trong giờ lịch sử.
geography|môn địa lý|/dʒiˈɑː.ɡrə.fi/|ge,og,ra,phy|I find a river on the map in geography.|Mình tìm một dòng sông trên bản đồ trong giờ địa lý.
lesson|bài học|/ˈles.ən/|les,son|Our lesson starts after the bell.|Bài học của chúng mình bắt đầu sau tiếng chuông.
homework|bài tập về nhà|/ˈhoʊm.wɝːk/|home,work|I finish my homework before dinner.|Mình làm xong bài tập trước bữa tối.
worksheet|phiếu bài tập|/ˈwɝːk.ʃiːt/|work,sheet|The worksheet has three pictures.|Phiếu bài tập có ba bức tranh.
textbook|sách giáo khoa|/ˈtekst.bʊk/|text,book|I open my textbook to page five.|Mình mở sách giáo khoa đến trang năm.
dictionary|từ điển|/ˈdɪk.ʃən.er.i/|dic,tion,ar,y|I find the word in a dictionary.|Mình tra từ đó trong từ điển.
alphabet|bảng chữ cái|/ˈæl.fə.bet/|al,pha,bet|We sing the alphabet together.|Chúng mình cùng hát bảng chữ cái.
letter|chữ cái|/ˈlet̬.ɚ/|let,ter|The letter B begins my name.|Chữ B đứng đầu tên mình.
sentence|câu|/ˈsen.təns/|sen,tence|I write a short sentence.|Mình viết một câu ngắn.
question|câu hỏi|/ˈkwes.tʃən/|ques,tion|The teacher asks a question.|Cô giáo đặt một câu hỏi.
answer|câu trả lời|/ˈæn.sɚ/|an,swer|I know the answer.|Mình biết câu trả lời.
break time|giờ ra chơi|/ˈbreɪk taɪm/|break,time|We play outside at break time.|Chúng mình chơi ngoài sân vào giờ ra chơi.
recess|giờ nghỉ giữa buổi|/ˈriː.ses/|re,cess|I drink water at recess.|Mình uống nước trong giờ nghỉ giữa buổi.
'@ },
  @{ name='hobby'; topic='t22'; level=2; pos='noun'; kind='object'; rows=@'
drawing|việc vẽ tranh|/ˈdrɔː.ɪŋ/|draw,ing|Drawing helps me show my ideas.|Vẽ tranh giúp mình thể hiện ý tưởng.
painting|việc tô màu|/ˈpeɪn.tɪŋ/|paint,ing|Painting makes my hands colorful.|Tô màu làm tay mình lấm màu.
reading|việc đọc sách|/ˈriː.dɪŋ/|read,ing|Reading is fun before bed.|Đọc sách trước giờ ngủ rất vui.
violin|đàn vi ô lông|/ˌvaɪ.əˈlɪn/|vi,o,lin|My sister plays the violin.|Chị mình chơi đàn vi ô lông.
flute|sáo|/fluːt/|flute|The flute sounds soft.|Tiếng sáo nghe dịu dàng.
trumpet|kèn trumpet|/ˈtrʌm.pɪt/|trum,pet|The trumpet makes a loud sound.|Chiếc kèn trumpet phát ra âm thanh lớn.
guitar|đàn ghi ta|/ɡɪˈtɑːr/|gui,tar|Dad teaches me a chord on the guitar.|Bố dạy mình một hợp âm trên đàn ghi ta.
keyboard|đàn phím điện tử|/ˈkiː.bɔːrd/|key,board|I press the white keys on the keyboard.|Mình bấm các phím trắng trên đàn.
harmonica|kèn ác mô ni ca|/hɑːrˈmɑː.nɪ.kə/|har,mon,i,ca|Grandpa plays a tune on his harmonica.|Ông chơi một giai điệu bằng kèn ác mô ni ca.
recorder|sáo dọc|/rɪˈkɔːr.dɚ/|re,cord,er|We practice the recorder at school.|Chúng mình tập thổi sáo dọc ở trường.
chess|cờ vua|/tʃes/|chess|I play chess with my brother.|Mình chơi cờ vua với anh trai.
checkers|cờ đam|/ˈtʃek.ɚz/|check,ers|The red pieces are mine in checkers.|Những quân đỏ là của mình trong trò cờ đam.
origami|nghệ thuật gấp giấy|/ˌɔːr.ɪˈɡɑː.mi/|or,i,ga,mi|I fold a bird with origami paper.|Mình gấp một con chim bằng giấy gấp hình.
craft|đồ thủ công|/kræft/|craft|Our craft uses paper and glue.|Đồ thủ công của chúng mình dùng giấy và hồ dán.
stamp|tem|/stæmp/|stamp|I put a new stamp in my album.|Mình cho một con tem mới vào bộ sưu tập.
collection|bộ sưu tập|/kəˈlek.ʃən/|col,lec,tion|My shell collection fills a small box.|Bộ sưu tập vỏ sò của mình đầy một chiếc hộp nhỏ.
photography|việc chụp ảnh|/fəˈtɑː.ɡrə.fi/|pho,tog,ra,phy|Photography helps us remember our trip.|Việc chụp ảnh giúp chúng mình nhớ chuyến đi.
camping|việc cắm trại|/ˈkæm.pɪŋ/|camp,ing|Camping by the lake is exciting.|Cắm trại bên hồ thật thú vị.
fishing|việc câu cá|/ˈfɪʃ.ɪŋ/|fish,ing|Fishing takes patience.|Câu cá cần sự kiên nhẫn.
gardening|việc làm vườn|/ˈɡɑːr.dən.ɪŋ/|gar,den,ing|Gardening keeps our flowers healthy.|Làm vườn giúp hoa của chúng mình khỏe mạnh.
'@ },
  @{ name='adjective'; topic='t23'; level=2; pos='adjective'; kind='scene'; rows=@'
curly|xoăn|/ˈkɝː.li/|cur,ly|Her curly hair bounces when she runs.|Mái tóc xoăn của bạn ấy nảy lên khi chạy.
straight|thẳng|/streɪt/|straight|Draw a straight line with your ruler.|Hãy dùng thước vẽ một đường thẳng.
round|tròn|/raʊnd/|round|The round stone fits in my hand.|Hòn đá tròn vừa trong tay mình.
sweet|ngọt|/swiːt/|sweet|This ripe peach tastes sweet.|Quả đào chín này có vị ngọt.
sour|chua|/ˈsaʊ.ɚ/|sour|The lemon tastes sour.|Quả chanh có vị chua.
salty|mặn|/ˈsɔːl.ti/|salt,y|The soup is too salty.|Bát súp này quá mặn.
spicy|cay|/ˈspaɪ.si/|spi,cy|The sauce is spicy, so I take a small bite.|Nước sốt cay nên mình chỉ nếm một chút.
bitter|đắng|/ˈbɪt̬.ɚ/|bit,ter|This leaf tastes bitter.|Chiếc lá này có vị đắng.
fresh|tươi|/freʃ/|fresh|The fresh vegetables smell nice.|Rau tươi có mùi dễ chịu.
ripe|chín|/raɪp/|ripe|The ripe banana is yellow.|Quả chuối chín màu vàng.
raw|sống, chưa nấu|/rɑː/|raw|This carrot is raw and crunchy.|Củ cà rốt này còn sống và giòn.
boiled|đã luộc|/bɔɪld/|boiled|I eat a boiled egg for breakfast.|Mình ăn một quả trứng luộc vào bữa sáng.
dirty|bẩn|/ˈdɝː.ti/|dir,ty|My shoes are dirty after the game.|Giày của mình bẩn sau trò chơi.
neat|gọn gàng|/niːt/|neat|Her desk is neat after she tidies it.|Bàn của bạn ấy gọn gàng sau khi dọn.
deep|sâu|/diːp/|deep|The water is deep near the rocks.|Nước gần những tảng đá rất sâu.
shallow|nông|/ˈʃæl.oʊ/|shal,low|We play in the shallow water.|Chúng mình chơi ở chỗ nước nông.
wide|rộng|/waɪd/|wide|The wide path goes to the park.|Con đường rộng dẫn đến công viên.
narrow|hẹp|/ˈner.oʊ/|nar,row|Only one child fits on the narrow bridge.|Chiếc cầu hẹp chỉ đủ một bạn nhỏ đi qua.
thick|dày|/θɪk/|thick|This book has thick pages.|Quyển sách này có những trang dày.
thin|mỏng|/θɪn/|thin|The thin paper tears easily.|Tờ giấy mỏng dễ rách.
smooth|nhẵn|/smuːð/|smooth|I touch the smooth shell.|Mình chạm vào vỏ sò nhẵn.
rough|thô ráp|/rʌf/|rough|The tree bark feels rough.|Vỏ cây sờ vào thấy thô ráp.
bright|sáng|/braɪt/|bright|The bright lamp lights the room.|Chiếc đèn sáng chiếu sáng căn phòng.
dark|tối|/dɑːrk/|dark|The room is dark at night.|Căn phòng tối vào ban đêm.
brave|dũng cảm|/breɪv/|brave|The brave child asks for help.|Bạn nhỏ dũng cảm nhờ giúp đỡ.
kind|tốt bụng|/kaɪnd/|kind|Our kind neighbor shares flowers.|Người hàng xóm tốt bụng chia cho chúng mình hoa.
polite|lễ phép|/pəˈlaɪt/|po,lite|A polite child says please.|Một bạn nhỏ lễ phép biết nói lời nhờ vả.
careful|cẩn thận|/ˈker.fəl/|care,ful|Be careful on the wet floor.|Hãy cẩn thận trên sàn ướt.
safe|an toàn|/seɪf/|safe|We are safe inside the house.|Chúng mình an toàn trong nhà.
dangerous|nguy hiểm|/ˈdeɪn.dʒɚ.əs/|dan,ger,ous|A hot stove is dangerous to touch.|Chạm vào bếp nóng rất nguy hiểm.
'@ },
  @{ name='verb'; topic='t21'; level=2; pos='verb'; kind='scene'; rows=@'
open the door|mở cửa|/ˈoʊ.pən ðə dɔːr/|o,pen,the,door|Please open the door for Grandma.|Hãy mở cửa cho bà nhé.
go shopping|đi mua sắm|/ɡoʊ ˈʃɑː.pɪŋ/|go,shop,ping|We go shopping for fruit.|Chúng mình đi mua trái cây.
fly a kite|thả diều|/flaɪ ə kaɪt/|fly,a,kite|I fly a kite on the hill.|Mình thả diều trên đồi.
set the table|dọn bàn ăn|/set ðə ˈteɪ.bəl/|set,the,ta,ble|I set the table before dinner.|Mình dọn bàn trước bữa tối.
make the bed|dọn giường|/meɪk ðə bed/|make,the,bed|I make the bed each morning.|Mình dọn giường mỗi sáng.
feed the dog|cho chó ăn|/fiːd ðə dɑːɡ/|feed,the,dog|Ben feeds the dog after school.|Ben cho chó ăn sau giờ học.
water the plants|tưới cây|/ˈwɔː.t̬ɚ ðə plænts/|wa,ter,the,plants|I water the plants with a small can.|Mình dùng bình nhỏ tưới cây.
plant a seed|gieo hạt|/plænt ə siːd/|plant,a,seed|We plant a seed in the garden.|Chúng mình gieo một hạt giống trong vườn.
pick flowers|hái hoa|/pɪk ˈflaʊ.ɚz/|pick,flow,ers|Please do not pick flowers in the park.|Đừng hái hoa trong công viên nhé.
carry a bag|mang túi|/ˈker.i ə bæɡ/|car,ry,a,bag|I carry a bag for Mom.|Mình mang một chiếc túi giúp mẹ.
push|đẩy|/pʊʃ/|push|Push the cart slowly.|Hãy đẩy xe chậm thôi.
pull|kéo|/pʊl/|pull|Pull the rope toward you.|Hãy kéo sợi dây về phía mình.
lift|nhấc lên|/lɪft/|lift|I lift the box with both hands.|Mình nhấc hộp bằng hai tay.
drop|làm rơi|/drɑːp/|drop|Do not drop the glass cup.|Đừng làm rơi chiếc cốc thủy tinh.
roll|lăn|/roʊl/|roll|Roll the ball to your friend.|Hãy lăn bóng cho bạn.
slide|trượt|/slaɪd/|slide|We slide down the playground slide.|Chúng mình trượt xuống cầu trượt ở sân chơi.
swing|đu đưa|/swɪŋ/|swing|I swing gently at the park.|Mình đu đưa nhẹ ở công viên.
skip|nhảy chân sáo|/skɪp/|skip|The children skip along the path.|Những bạn nhỏ nhảy chân sáo dọc con đường.
tiptoe|đi nhón chân|/ˈtɪp.toʊ/|tip,toe|We tiptoe past the sleeping baby.|Chúng mình đi nhón chân qua em bé đang ngủ.
wave|vẫy tay|/weɪv/|wave|Wave to Dad across the street.|Hãy vẫy tay với bố ở bên kia đường.
smile|mỉm cười|/smaɪl/|smile|Lily smiles at her new friend.|Lily mỉm cười với người bạn mới.
laugh|cười|/læf/|laugh|The funny story makes us laugh.|Câu chuyện vui làm chúng mình bật cười.
cry|khóc|/kraɪ/|cry|The baby cries when she is hungry.|Em bé khóc khi đói.
whisper|thì thầm|/ˈwɪs.pɚ/|whis,per|Please whisper in the library.|Hãy nói thì thầm trong thư viện.
shout|hét to|/ʃaʊt/|shout|Do not shout near the baby.|Đừng hét to gần em bé.
share|chia sẻ|/ʃer/|share|We share the crayons at school.|Chúng mình chia sẻ bút sáp màu ở trường.
borrow|mượn|/ˈbɑːr.oʊ/|bor,row|May I borrow your ruler?|Mình mượn thước của bạn được không?
lend|cho mượn|/lend/|lend|I lend Ben my blue pen.|Mình cho Ben mượn cây bút xanh.
choose|chọn|/tʃuːz/|choose|Choose a book to read tonight.|Hãy chọn một quyển sách để đọc tối nay.
find|tìm thấy|/faɪnd/|find|I find my key under the table.|Mình tìm thấy chìa khóa dưới bàn.
lose|làm mất|/luːz/|lose|I do not want to lose my hat.|Mình không muốn làm mất mũ.
build|xây|/bɪld/|build|We build a tower with blocks.|Chúng mình xây tháp bằng khối xếp hình.
fix|sửa|/fɪks/|fix|Dad fixes the broken bike.|Bố sửa chiếc xe đạp bị hỏng.
fold|gấp|/foʊld/|fold|Fold the paper into a boat.|Hãy gấp tờ giấy thành chiếc thuyền.
cut|cắt|/kʌt/|cut|I cut the paper with scissors.|Mình dùng kéo cắt giấy.
mix|trộn|/mɪks/|mix|Mix the flour and water in a bowl.|Hãy trộn bột mì và nước trong bát.
pour|rót|/pɔːr/|pour|Pour the milk into the cup.|Hãy rót sữa vào cốc.
peel|bóc vỏ|/piːl/|peel|I peel a banana for my sister.|Mình bóc chuối cho em gái.
slice|thái lát|/slaɪs/|slice|Mom slices the cucumber thinly.|Mẹ thái dưa leo thành lát mỏng.
stir|khuấy|/stɝː/|stir|Stir the soup with a spoon.|Hãy dùng thìa khuấy súp.
'@ },
  @{ name='confusable'; topic='t23'; level=3; pos='noun'; kind='object'; rows=@'
ship|tàu thủy|/ʃɪp/|ship|The ship sails across the sea.|Con tàu đi qua biển.
pan|chảo|/pæn/|pan|The pan is on the stove.|Cái chảo ở trên bếp.
three|ba|/θriː/|three|I have three pencils.|Mình có ba cây bút chì.
back|lưng|/bæk/|back|My backpack rests on my back.|Cặp sách nằm trên lưng mình.
cap|mũ lưỡi trai|/kæp/|cap|Ben wears a red cap.|Ben đội một chiếc mũ lưỡi trai đỏ.
cup|cốc|/kʌp/|cup|The cup holds warm milk.|Cốc đựng sữa ấm.
bed|giường|/bed/|bed|The cat sleeps on my bed.|Con mèo ngủ trên giường mình.
bad|xấu|/bæd/|bad|A bad storm keeps us indoors.|Một cơn bão dữ làm chúng mình phải ở trong nhà.
pin|ghim|/pɪn/|pin|I put a pin on the map.|Mình ghim một chiếc ghim lên bản đồ.
bin|thùng rác|/bɪn/|bin|Put the paper in the bin.|Hãy bỏ giấy vào thùng rác.
sock|chiếc tất|/sɑːk/|sock|I find one sock under the bed.|Mình tìm thấy một chiếc tất dưới giường.
rock|tảng đá|/rɑːk/|rock|A small lizard sits on the rock.|Một con thằn lằn nhỏ nằm trên tảng đá.
seat|chỗ ngồi|/siːt/|seat|This seat is next to the window.|Chỗ ngồi này ở cạnh cửa sổ.
sheet|tấm ga|/ʃiːt/|sheet|Mom puts a clean sheet on the bed.|Mẹ trải tấm ga sạch lên giường.
coat|áo khoác|/koʊt/|coat|My coat keeps me warm.|Áo khoác giữ ấm cho mình.
goat|dê|/ɡoʊt/|goat|The goat eats grass.|Con dê ăn cỏ.
boat|thuyền|/boʊt/|boat|The boat floats on the lake.|Chiếc thuyền nổi trên hồ.
soap|xà phòng|/soʊp/|soap|Soap makes bubbles in my hands.|Xà phòng tạo bọt trong tay mình.
rice|cơm|/raɪs/|rice|I eat rice for lunch.|Mình ăn cơm vào bữa trưa.
mice|những con chuột|/maɪs/|mice|The mice hide behind the box.|Những con chuột nấp sau chiếc hộp.
hair|tóc|/her/|hair|Her hair is long and curly.|Tóc bạn ấy dài và xoăn.
hare|thỏ rừng|/her/|hare|A hare runs across the field.|Một con thỏ rừng chạy qua cánh đồng.
pear|quả lê|/per/|pear|The pear is green.|Quả lê màu xanh.
pair|một đôi|/per/|pair|I wear a pair of gloves.|Mình đeo một đôi găng tay.
sun|mặt trời|/sʌn/|sun|The sun shines over the hills.|Mặt trời chiếu sáng trên những ngọn đồi.
son|con trai|/sʌn/|son|The farmer's son helps with the hens.|Con trai bác nông dân giúp chăm gà mái.
see|nhìn thấy|/siː/|see|I see a bird in the tree.|Mình nhìn thấy một con chim trên cây.
sea|biển|/siː/|sea|The sea is blue and wide.|Biển xanh và rộng.
write|viết|/raɪt/|write|I write my name in my notebook.|Mình viết tên vào vở.
right|bên phải|/raɪt/|right|Turn right at the school gate.|Hãy rẽ phải ở cổng trường.
'@ }
)
$groups = @($groups | Where-Object name -ne 'confusable')
$groups += @{ name='confusable'; topic='t23'; level=3; pos='noun'; kind='object'; rows=@'
pin|ghim|/pɪn/|pin|I put a pin on the map.|Mình ghim một chiếc ghim lên bản đồ.
bin|thùng rác|/bɪn/|bin|Put the paper in the bin.|Hãy bỏ giấy vào thùng rác.
rock|tảng đá|/rɑːk/|rock|A small lizard sits on the rock.|Một con thằn lằn nhỏ nằm trên tảng đá.
lock|ổ khóa|/lɑːk/|lock|The lock keeps the gate closed.|Ổ khóa giữ cổng đóng.
seat|chỗ ngồi|/siːt/|seat|This seat is next to the window.|Chỗ ngồi này ở cạnh cửa sổ.
sheet|tấm ga|/ʃiːt/|sheet|Mom puts a clean sheet on the bed.|Mẹ trải tấm ga sạch lên giường.
mice|những con chuột|/maɪs/|mice|The mice hide behind the box.|Những con chuột nấp sau chiếc hộp.
hare|thỏ rừng|/her/|hare|A hare runs across the field.|Một con thỏ rừng chạy qua cánh đồng.
pair|một đôi|/per/|pair|I wear a pair of gloves.|Mình đeo một đôi găng tay.
son|con trai|/sʌn/|son|The farmer's son helps with the hens.|Con trai bác nông dân giúp chăm gà mái.
see|nhìn thấy|/siː/|see|I see a bird in the tree.|Mình nhìn thấy một con chim trên cây.
right|bên phải|/raɪt/|right|Turn right at the school gate.|Hãy rẽ phải ở cổng trường.
chip|mảnh nhỏ|/tʃɪp/|chip|A chip of paint falls from the box.|Một mảnh sơn nhỏ bong ra khỏi chiếc hộp.
cheap|rẻ|/tʃiːp/|cheap|This little notebook is cheap.|Quyển vở nhỏ này có giá rẻ.
slip|trượt chân|/slɪp/|slip|I might slip on the wet floor.|Mình có thể trượt chân trên sàn ướt.
sleepyhead|người hay ngủ nướng|/ˈsliː.pi.hed/|sleep,y,head|Dad calls me a sleepyhead on Sunday.|Bố gọi mình là người hay ngủ nướng vào Chủ nhật.
shell|vỏ sò|/ʃel/|shell|I found a pink shell by the sea.|Mình tìm được một vỏ sò hồng bên biển.
smell|mùi|/smel/|smell|The smell of bread fills the kitchen.|Mùi bánh mì lan khắp bếp.
tail|đuôi|/teɪl/|tail|The puppy wags its tail.|Chú chó con vẫy đuôi.
tale|câu chuyện kể|/teɪl/|tale|Grandpa tells a funny tale.|Ông kể một câu chuyện vui.
fair|công bằng|/fer/|fair|It is fair to take turns.|Thay phiên nhau là công bằng.
fare|tiền vé|/fer/|fare|Mom pays the bus fare.|Mẹ trả tiền vé xe buýt.
knight|hiệp sĩ|/naɪt/|knight|The knight rides a white horse in the story.|Hiệp sĩ cưỡi ngựa trắng trong câu chuyện.
nighttime|ban đêm|/ˈnaɪt.taɪm/|night,time|The stars come out at nighttime.|Các ngôi sao hiện ra vào ban đêm.
buy|mua|/baɪ/|buy|We buy fruit at the market.|Chúng mình mua trái cây ở chợ.
by|ở cạnh|/baɪ/|by|My chair is by the window.|Ghế của mình ở cạnh cửa sổ.
hear|nghe thấy|/hɪr/|hear|I hear a bird singing outside.|Mình nghe thấy chim hót ngoài sân.
dear|thân yêu|/dɪr/|dear|Dear Grandma, I miss you.|Bà thân yêu, cháu nhớ bà.
peace|hòa bình|/piːs/|peace|We draw a dove for peace.|Chúng mình vẽ chim bồ câu tượng trưng cho hòa bình.
piece|mảnh|/piːs/|piece|One piece of the puzzle is missing.|Bộ xếp hình thiếu một mảnh.
'@ }

$words = [System.Collections.Generic.List[object]]::new()
$used = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
foreach ($g in $groups) {
  $rows = @($g.rows.Trim().Split("`n") | Where-Object { $_.Trim() })
  Write-Host "$($g.name): $($rows.Count)"
  foreach ($line in $rows) {
    $p = $line.Trim().Split('|')
    if ($p.Count -ne 6) { throw "Bad row: $line" }
    $word = $p[0].Trim()
    $id = ($word.ToLowerInvariant() -replace '[^a-z0-9]+','_').Trim('_')
    if ($coreIds.Contains($id)) { throw "Core overlap: $word" }
    if (-not $used.Add($id)) { throw "Duplicate IOE: $word" }
    $kind = $g.kind
    if ($g.name -eq 'confusable' -and @('cheap','slip','fair','buy','by','hear','dear','peace').Contains($id)) { $kind='scene' }
    $hint = $p[4].Trim().TrimEnd('.')
    $words.Add([ordered]@{
      id=$id; word=$word; topic=$g.topic; pack='ioe'; pos=$g.pos;
      ipa=$p[2].Trim(); syllables=@($p[3].Trim().Split(',')); phonicsFocus=@($p[3].Trim().Split(',')[0].ToLowerInvariant());
      vi=$p[1].Trim(); example=[ordered]@{ en=$p[4].Trim(); vi=$p[5].Trim(); id="s_$($id)_1" };
      image=[ordered]@{ kind=$kind; hint=$hint; file= $(if($kind -eq 'none'){$null}else{$id}) };
      audio=[ordered]@{ normal="audio/words/$id.mp3"; slow="audio/words/$($id)_slow.mp3" };
      confusables=@(); level=$g.level
    })
  }
}
if ($words.Count -ne 300) { throw "Expected 300 words, got $($words.Count)" }
$out = Join-Path $base 'words-ioe.json'
$json = ConvertTo-Json -InputObject $words.ToArray() -Depth 8
[IO.File]::WriteAllText($out, $json, [Text.UTF8Encoding]::new($false))
Write-Host "Wrote $out ($($words.Count) words)"
