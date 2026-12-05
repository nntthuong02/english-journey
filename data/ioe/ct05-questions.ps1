$ErrorActionPreference='Stop'
$outDir=Join-Path $PSScriptRoot 'questions'
[IO.Directory]::CreateDirectory($outDir) | Out-Null
$sets = @(
@{ type='Q5'; skill='grammar:word_order'; rows=@'
t01|1|your / What / name / is / ?|What your name is?~What is your name?~Is what your name?~Your name what is?|1|Câu hỏi tên có trật tự What is your name?| 
t01|1|am / I / Lily / .|Am I Lily.~Lily I am.~I am Lily.~I Lily am.|2|Câu kể bắt đầu bằng chủ ngữ I rồi đến am.| 
t01|1|you / How / are / ?|How you are?~How are you?~Are how you?~You are how?|1|Câu hỏi thăm dùng How are you?| 
t02|1|old / are / How / you / ?|How old are you?~How are old you?~Old how are you?~Are you how old?|0|How old đứng đầu câu hỏi tuổi.| 
t02|1|many / are / there / How / cats / ?|How cats many are there?~There are how many cats?~How many cats are there?~How are many cats there?|2|How many đứng ngay trước danh từ đếm được cats.| 
t03|1|is / What / it / color / ?|What is color it?~What color is it?~Color what is it?~What it is color?|1|Hỏi màu sắc dùng What color is it?| 
t04|1|a / It / circle / is / .|It a circle is.~A circle it is.~It is a circle.~Circle is it a.|2|Câu kể dùng It is a trước danh từ số ít.| 
t05|1|this / What / is / ?|This is what?~Is this what?~What this is?~What is this?|3|What is this? hỏi về vật ở gần.| 
t05|1|is / my / This / ruler / .|This my ruler is.~This is my ruler.~My this is ruler.~Is this my ruler.|1|This is my ruler là câu giới thiệu đồ vật.| 
t06|1|book / Open / your / .|Open your book.~Your open book.~Book open your.~Open book your.|0|Câu mệnh lệnh bắt đầu bằng động từ Open.| 
t06|1|please / down / Sit / .|Down sit please.~Please down sit.~Sit down, please.~Sit please down.|2|Sit down là cụm mệnh lệnh; please ở cuối.| 
t07|1|my / This / nose / is / .|This my nose is.~This is my nose.~My nose is this?~Is my this nose.|1|This is my nose giới thiệu bộ phận cơ thể.| 
t08|1|my / is / She / sister / .|She my sister is.~My is she sister.~She is my sister.~Is she my sister.|2|She đi với is, rồi đến my sister.| 
t09|1|a / have / I / kite / .|I have a kite.~I a kite have.~Have I a kite.~A kite I have.|0|Câu kể dùng I have a kite.| 
t10|1|a / has / The / dog / tail / .|The dog a tail has.~The dog has a tail.~Has the dog a tail.~A tail dog has the.|1|Chủ ngữ The dog đi với has.| 
t11|1|can / tiger / run / A / .|A tiger can run.~A can tiger run.~Tiger a can run.~Can a tiger run.|0|Can đứng trước động từ nguyên mẫu run.| 
t12|1|some / want / I / rice / .|Some rice I want?~I some want rice.~I want some rice.~Want I rice some.|2|I want some rice là trật tự câu kể.| 
t13|1|an / is / This / onion / .|This is an onion.~This an onion is.~This is a onion.~An onion this is.|0|Onion bắt đầu bằng âm nguyên âm nên dùng an.| 
t14|1|wearing / a / I / am / hat / .|I wearing am a hat.~I am wearing a hat.~Am I wearing a hat.~I am a wearing hat.|1|Am wearing diễn tả việc đang mặc.| 
t15|1|under / is / The / the / cat / table / .|The cat under is the table.~The cat is under the table.~Under the table cat is the.~Is the cat under the table.|1|Under the table chỉ vị trí ở dưới bàn.| 
t16|1|happy / am / I / .|Happy I am?~I happy am.~Am I happy.~I am happy.|3|I đi với am trước tính từ happy.| 
t17|1|today / sunny / is / It / .|It sunny is today.~Today it sunny is.~It is sunny today.~Is it sunny today.|2|It is sunny today là câu kể về thời tiết.| 
t18|1|a / is / My / doctor / mom / .|My mom is a doctor.~My is mom a doctor.~A doctor my mom is?~My mom a doctor is.|0|Nghề nghiệp số ít có mạo từ a.| 
t19|1|by / go / I / bus / to / school / .|I go by school to bus.~I go to school by bus.~By bus I to school go.~I school go to by bus.|1|By bus nói phương tiện đi học.| 
t20|1|to / go / the / Let's / park / .|Let's go the to park.~Go let's to the park.~Let's go to the park.~Let's to the park go.|2|Let's go to the park là lời rủ đi công viên.| 
t21|2|up / at / I / six / get / .|I get up at six.~I at six get up?~I get at up six.~At six I get up?|0|Get up là cụm động từ, at đứng trước giờ.| 
t21|2|on / We / Monday / read / .|We on Monday read?~We read on Monday.~Monday read we on.~Read we on Monday.|1|On đi trước thứ trong tuần.| 
t22|2|you / swim / Can / ?|You can swim?~Can swim you?~Can you swim?~Swim can you?|2|Câu hỏi khả năng đưa Can lên trước you.| 
t22|2|like / I / chess / playing / .|I like playing chess.~I playing like chess.~I like chess playing?~Like I playing chess.|0|Like có thể đi với động từ thêm -ing.| 
t23|2|has / curly / She / hair / .|She curly has hair.~She has curly hair.~Curly she hair has.~Has she curly hair.|1|Curly là tính từ đứng trước hair.| 
t23|2|is / too / soup / salty / The / .|The soup too is salty.~The salty soup too is.~The soup is too salty.~The soup is salty too?|2|Too đứng trước tính từ salty để chỉ quá mặn.| 
t24|2|are / books / These / my / .|These are my books.~These my books are?~Are these books my.~My these are books.|0|These đi với are và danh từ số nhiều books.| 
t24|2|in / are / There / two / box / the / toys / .|There two toys are in the box.~There are two toys in the box.~In the box there two toys are.~There are in two toys the box.|1|There are đi với two toys, rồi đến nơi chốn.| 
t05|2|borrow / I / your / May / eraser / ?|May I borrow your eraser?~I may your eraser borrow?~May borrow I your eraser?~May I your borrow eraser?|0|May I borrow...? là lời hỏi mượn lịch sự.| 
t06|2|hand / your / Raise / please / , / .|Raise your hand, please.~Your hand raise, please.~Please your hand raise.~Raise please your hand.|0|Raise your hand là cụm mệnh lệnh đúng.| 
t08|2|who / this / is / ?|Who this is?~Who is this?~Is this who?~This is who?|1|Who is this? dùng để hỏi người ở gần.| 
t10|2|the / farm / lives / on / cow / A / .|A cow lives the on farm.~On farm a cow lives the.~A cow lives on the farm.~A cow on lives the farm.|2|On the farm là cụm chỉ nơi sống của bò.| 
t11|2|eight / has / An / arms / octopus / .|An octopus has eight arms.~An has octopus eight arms.~Eight arms has an octopus?~Octopus an has arms eight.|0|Chủ ngữ An octopus đi với has.| 
t12|2|for / yogurt / I / snack / eat / a / .|I yogurt eat for a snack.~I eat yogurt for a snack.~For snack a I eat yogurt.~I eat for yogurt a snack.|1|For a snack chỉ bữa ăn nhẹ.| 
t13|2|green / are / The / peas / .|The peas green are.~Are the peas green.~The peas are green.~The green are peas.|2|Peas số nhiều nên dùng are.| 
t14|2|in / closet / my / is / coat / The / .|The coat is in my closet.~The coat my in is closet.~In my is the coat closet.~The closet is in my coat.|0|In my closet cho biết áo khoác ở trong tủ.| 
t15|2|table / set / the / I / .|I the table set.~I set the table.~Set I the table.~The set I table.|1|Set the table nghĩa là dọn bàn ăn.| 
t16|2|feel / you / do / How / ?|How you do feel?~How feel do you?~How do you feel?~Do how you feel?|2|How do you feel? hỏi cảm giác của người nghe.| 
t17|2|the / shines / sun / The / .|The sun shines.~The shines sun.~Sun the shines.~Shines the sun.|0|The sun là chủ ngữ, shines là động từ.| 
t18|2|want / a / be / pilot / to / I / .|I want a pilot to be.~I want to be a pilot.~I to want be pilot a.~To be I want a pilot.|1|Want to be diễn tả nghề muốn làm.| 
t19|2|at / bus / the / stop / Wait / .|At the bus wait stop.~Wait the at bus stop.~Wait at the bus stop.~The bus stop wait at.|2|Wait at the bus stop là trật tự mệnh lệnh.| 
t20|2|library / the / going / to / is / She / .|She is going to the library.~She going is to the library.~She is the library to going.~Is going she to the library.|0|Is going to chỉ nơi bạn ấy đang đi tới.| 
t21|2|one / Wait / minute / please / , / .|One wait minute, please.~Wait one minute, please.~Please wait minute one.~Wait please one minute.|1|Wait one minute là lời yêu cầu đợi một phút.| 
t22|2|violin / the / plays / My / sister / .|My sister the violin plays.~My plays sister the violin.~My sister plays the violin.~Plays my sister the violin.|2|Tên nhạc cụ đi với the trong plays the violin.| 
t23|2|bridge / narrow / is / The / .|The bridge is narrow.~Narrow the bridge is.~The narrow is bridge.~Is bridge the narrow.|0|Narrow là tính từ đứng sau is trong câu này.| 
t24|2|under / bin / is / The / desk / the / .|Under the desk bin is the.~The bin is under the desk.~The desk is under the bin.~The bin under is the desk.|1|Under the desk chỉ thùng ở dưới bàn.| 
t05|3|the / dictionary / Find / in / word / the / .|Find in the word the dictionary.~Find the word the in dictionary.~Find the word in the dictionary.~The word find in dictionary the.|2|Find the word in the dictionary là câu mệnh lệnh.| 
t08|3|Grandma / on / visit / We / Saturday / .|We visit Grandma on Saturday.~We on Saturday visit Grandma?~Visit we Grandma on Saturday.~We Grandma visit on Saturday.|0|On Saturday là cụm chỉ thời gian đặt cuối câu.| 
t10|3|sideways / crab / The / walks / .|The crab sideways walks?~The crab walks sideways.~Sideways the walks crab.~Walks the crab sideways.|1|Sideways là trạng từ đứng sau walks.| 
t11|3|its / opens / peacock / The / tail / .|The peacock tail opens its.~Opens the peacock its tail.~The peacock opens its tail.~Its tail the peacock opens?|2|Its tail nghĩa là chiếc đuôi của nó.| 
t12|3|soup / stir / the / Please / .|Please stir the soup.~Stir please the soup.~The soup please stir?~Please the stir soup.|0|Please stir the soup là lời nhờ khuấy súp.| 
t13|3|avocado / a / seed / has / large / An / .|An avocado a large seed has.~An avocado has a large seed.~A large avocado has seed a.~Has an avocado a large seed.|1|An avocado là chủ ngữ, has là động từ.| 
t15|3|the / lid / jar / on / Put / the / .|Put the jar on the lid.~Put on the lid the jar.~Put the lid on the jar.~The lid put the jar on.|2|Put the lid on the jar nghĩa là đậy nắp lọ.| 
t17|3|the / flows / river / past / village / our / The / .|The river flows past our village.~The river past flows our village.~Our village the river flows past.~Flows the river past our village.|0|Past our village chỉ dòng sông chảy qua làng.| 
t21|3|each / make / bed / morning / my / I / .|I my bed make each morning.~I make my bed each morning.~Each my morning I make bed.~I make each morning my bed?|1|Make my bed nghĩa là dọn giường của mình.| 
'@ },
@{ type='Q11'; skill='grammar:sentence_check'; rows=@'
t01|1|Choose the correct sentence.|I is Lily.~I am Lily.~I are Lily.~I be Lily.|1|I đi với am.| 
t01|1|Choose the correct greeting.|Good morning!~Good mornings!~Morning good!~A good morning!|0|Lời chào buổi sáng là Good morning!| 
t02|1|Choose the correct sentence.|I am six year old.~I am six years old.~I is six years old.~I six years am old.|1|Sau số sáu dùng years old.| 
t02|1|Choose the correct question.|How many cat are there?~How many cats are there?~How much cats are there?~How many cats is there?|1|Many đi với cats số nhiều và are.| 
t03|1|Choose the correct sentence.|It is a blue ball.~It is an blue ball.~It blue is a ball.~It is a ball blue.|0|Tính từ blue đứng trước ball; dùng a.| 
t04|1|Choose the correct question.|What shape it is?~What shape is it?~Shape what is it?~What is shape it?|1|Trật tự câu hỏi là What shape is it?| 
t05|1|Choose the correct sentence.|This is an pen.~This is a pen.~These is a pen.~This a pen is.|1|Pen bắt đầu bằng phụ âm nên dùng a.| 
t05|1|Choose the correct sentence.|I have two pencil.~I have two pencils.~I has two pencils.~I have two pencil's.|1|Two đi với danh từ số nhiều pencils.| 
t06|1|Choose the correct instruction.|Opens your book.~Open your book.~Opening your book.~Your book open.|1|Mệnh lệnh dùng động từ nguyên mẫu Open.| 
t06|1|Choose the correct instruction.|Please sits down.~Sit down, please.~Please sitting down.~Sit please down.|1|Sit down là cụm mệnh lệnh.| 
t07|1|Choose the correct sentence.|I have two foot.~I have two feet.~I have two feets.~I has two feet.|1|Số nhiều của foot là feet.| 
t08|1|Choose the correct sentence.|She are my sister.~She is my sister.~Her is my sister.~She my sister is.|1|She đi với is.| 
t09|1|Choose the correct question.|Do you has a kite?~Do you have a kite?~Does you have a kite?~Do have you a kite?|1|Sau Do you dùng have.| 
t10|1|Choose the correct sentence.|The dog have a tail.~The dog has a tail.~The dog haves a tail.~The dog is have a tail.|1|The dog số ít đi với has.| 
t11|1|Choose the correct sentence.|A tiger can runs.~A tiger can run.~A tiger cans run.~A tiger can running.|1|Sau can là động từ nguyên mẫu run.| 
t12|1|Choose the correct sentence.|I want a rice.~I want some rice.~I want an rice.~I wants some rice.|1|Rice không đếm được, dùng some.| 
t13|1|Choose the correct sentence.|I eat an apple.~I eat a apple.~I eats an apple.~I eat apple an.|0|Apple bắt đầu bằng âm nguyên âm nên dùng an.| 
t14|1|Choose the correct sentence.|I am wear a hat.~I am wearing a hat.~I wearing a hat.~I is wearing a hat.|1|Am wearing là cấu trúc hiện tại tiếp diễn với I.| 
t15|1|Choose the correct sentence.|The cat is in the box.~The cat are in the box.~The cat in is the box.~The cat is on the box.|0|The cat số ít đi với is; in là ở trong.| 
t16|1|Choose the correct sentence.|I am happy.~I is happy.~I are happy.~I happy am.|0|I đi với am.| 
t17|2|Choose the correct sentence.|It is rainy today.~It are rainy today.~It rainy is today.~Today it rainy.|0|It đi với is trước rainy.| 
t18|2|Choose the correct sentence.|She is a doctor.~She is an doctor.~She are a doctor.~She a doctor is.|0|Doctor bắt đầu bằng phụ âm nên dùng a.| 
t19|2|Choose the correct sentence.|I go to school by bus.~I go school by bus to.~I go to school on bus by.~I goes to school by bus.|0|Go to school by bus có trật tự đúng.| 
t20|2|Choose the correct sentence.|We go to the library.~We goes to the library.~We go library to the.~We going to the library.|0|We đi với go, và to chỉ đích đến.| 
t21|2|Choose the correct sentence.|We read on Monday.~We read in Monday.~We read at Monday.~We reading on Monday.|0|Ngày trong tuần đi với on.| 
t21|2|Choose the correct sentence.|February comes after January.~February come after January.~February comes before January.~February coming after January.|0|Tháng Hai đứng sau tháng Một.| 
t21|2|Choose the correct sentence.|A year has twelve months.~A year have twelve months.~A year has twelve month.~A year is twelve months has.|0|A year số ít dùng has, twelve dùng months.| 
t21|2|Choose the correct sentence.|This is my first day.~This is my one day.~This is my first days.~This is first my day.|0|First là số thứ tự, đứng trước day.| 
t05|2|Choose the correct sentence.|I find words in a dictionary.~I finds words in a dictionary.~I find word in an dictionary.~I find words on a dictionary.|0|I đi với find; in a dictionary là trong từ điển.| 
t05|2|Choose the correct sentence.|Our lesson starts now.~Our lesson start now.~Our lessons starts now.~Our lesson now starts it.|0|Our lesson số ít đi với starts.| 
t05|2|Choose the correct sentence.|The teacher asks a question.~The teacher ask a question.~The teacher asks an question.~The teacher is ask a question.|0|Teacher số ít dùng asks; question đi với a.| 
t05|2|Choose the correct sentence.|The letters are on the board.~The letters is on the board.~The letter are on the board.~The letters on the board is.|0|Letters số nhiều đi với are.| 
t10|2|Choose the correct sentence.|An ant carries a crumb.~A ant carries a crumb.~An ant carry a crumb.~An ant carries an crumb.|0|Ant dùng an; chủ ngữ số ít dùng carries.| 
t11|2|Choose the correct sentence.|A crab has two claws.~A crab have two claws.~A crab has two claw.~An crab has two claws.|0|Crab số ít dùng has; two dùng claws.| 
t11|2|Choose the correct sentence.|The snails move slowly.~The snails moves slowly.~The snail move slowly.~The snails moving slowly.|0|Snails số nhiều đi với move.| 
t11|2|Choose the correct sentence.|A bat flies at night.~A bat fly at night.~A bat flies in night.~An bat flies at night.|0|Bat số ít dùng flies; at night là ban đêm.| 
t11|2|Choose the correct sentence.|The cheetah runs fast.~The cheetah run fast.~The cheetah runs fastly.~The cheetah fast runs is.|0|Cheetah số ít dùng runs; fast là trạng từ đúng.| 
t13|2|Choose the correct sentence.|Peas are green.~Peas is green.~Pea are green.~Peas green are.|0|Peas số nhiều đi với are.| 
t13|2|Choose the correct sentence.|This onion is large.~This onion are large.~This onions is large.~This is onion large.|0|This onion số ít đi với is.| 
t13|2|Choose the correct sentence.|The lemon tastes sour.~The lemon taste sour.~The lemon tastes sourly.~The lemon sour tastes is.|0|Lemon số ít đi với tastes; sour là tính từ.| 
t13|2|Choose the correct sentence.|I put blueberries on my oatmeal.~I put blueberrys on my oatmeal.~I puts blueberries on my oatmeal.~I put blueberries in my oatmeal on.|0|Số nhiều của blueberry là blueberries.| 
t15|3|Choose the correct sentence.|The lid is on the jar.~The lid are on the jar.~The lid on is the jar.~The lids is on the jar.|0|Lid số ít đi với is; on chỉ vị trí ở trên.| 
t15|3|Choose the correct sentence.|Mom cooks in the kitchen.~Mom cook in the kitchen.~Mom cooks at the kitchen in.~Mom is cooks in the kitchen.|0|Mom số ít đi với cooks.| 
t15|3|Choose the correct sentence.|I dry my hands with a towel.~I dries my hands with a towel.~I dry my hand with an towel.~I dry my hands by a towel with.|0|I dùng dry; towel bắt đầu bằng phụ âm dùng a.| 
t15|3|Choose the correct sentence.|The curtains cover the window.~The curtains covers the window.~The curtain cover the window.~The curtains is cover the window.|0|Curtains số nhiều đi với cover.| 
t17|3|Choose the correct sentence.|The river flows past our village.~The river flow past our village.~The river flows passed our village.~The river is flows past our village.|0|River số ít dùng flows; past nghĩa là đi qua.| 
t17|3|Choose the correct sentence.|The roots grow in the soil.~The roots grows in the soil.~The root grow in the soil.~The roots in the soil grows.|0|Roots số nhiều đi với grow.| 
t17|3|Choose the correct sentence.|An island is in the lake.~A island is in the lake.~An island are in the lake.~An island in the lake are.|0|Island bắt đầu bằng âm nguyên âm dùng an.| 
t17|3|Choose the correct sentence.|The forest has tall trees.~The forest have tall trees.~The forest has tall tree.~The forest is has tall trees.|0|Forest số ít dùng has; trees số nhiều.| 
t22|3|Choose the correct sentence.|She plays the violin.~She play the violin.~She plays a violin the.~She is plays the violin.|0|She số ít dùng plays; nhạc cụ đi với the.| 
t22|3|Choose the correct sentence.|We play chess on Saturday.~We plays chess on Saturday.~We play chess in Saturday.~We playing chess on Saturday.|0|We dùng play; thứ trong tuần đi với on.| 
t22|3|Choose the correct sentence.|I like reading stories.~I like read stories.~I likes reading stories.~I like reading storys.|0|Like có thể đi với reading; stories là số nhiều đúng.| 
t22|3|Choose the correct sentence.|They go fishing by the lake.~They goes fishing by the lake.~They go fish by the lake.~They going fishing by the lake.|0|They đi với go; go fishing là cụm đúng.| 
t23|3|Choose the correct sentence.|This bridge is narrow.~This bridge are narrow.~These bridge is narrow.~This bridge narrow is.|0|This bridge số ít đi với is.| 
t23|3|Choose the correct sentence.|The soup is too salty.~The soup too is salty.~The soup is salty too much.~The soup are too salty.|0|Too đứng ngay trước tính từ salty.| 
t23|3|Choose the correct sentence.|Her hair is curly.~Her hair are curly.~Her hairs is curly.~Her hair curly is.|0|Hair trong câu này là danh từ không đếm được, đi với is.| 
t23|3|Choose the correct sentence.|The stone feels rough.~The stone feel rough.~The stone feels roughly.~The stone is feels rough.|0|Stone số ít dùng feels; rough là tính từ.| 
t23|3|Choose the correct sentence.|Be careful near the stove.~Be carefully near the stove.~Being careful near the stove.~Careful be near stove the.|0|Sau Be dùng tính từ careful.| 
t24|3|Choose the correct sentence.|There are two cups on the tray.~There is two cups on the tray.~There are two cup on the tray.~There two cups are on the tray.|0|Two cups số nhiều nên dùng There are.| 
t24|3|Choose the correct sentence.|These are my books.~These is my books.~This are my books.~These are my book.|0|These đi với are và danh từ số nhiều books.| 
'@ },
@{ type='Q10'; skill='reading:comprehension'; rows=@'
t01|1|Lily says, "Hello, Ben!" What does Lily say?|Hello.~Goodbye.~Sorry.~Thank you.|0|Lily chào Ben bằng Hello.| 
t02|1|Ben has two red balls and one blue ball. How many balls does Ben have?|One.~Two.~Three.~Four.|2|Hai cộng một là ba quả bóng.| 
t03|1|The kite is yellow. The balloon is pink. What is pink?|The kite.~The balloon.~The car.~The bag.|1|Đoạn văn nói quả bóng bay màu hồng.| 
t04|1|I draw a circle and a square. Which shape is round?|The square.~The line.~The circle.~The triangle.|2|Hình tròn là circle.| 
t05|1|My pencil is in my bag. Where is my pencil?|On the desk.~In my bag.~Under a chair.~By the door.|1|Bút chì nằm trong cặp.| 
t06|1|The teacher says, "Stand up, please." What should the children do?|Sit down.~Open books.~Stand up.~Go home.|2|Cô yêu cầu các em đứng lên.| 
t07|1|I smell a flower with my nose. What do I use?|My ears.~My nose.~My feet.~My hands.|1|Mũi dùng để ngửi hoa.| 
t08|1|This is my aunt. She is my mom's sister. Who is she?|My aunt.~My cousin.~My grandma.~My baby.|0|Chị em gái của mẹ là cô hoặc dì, tức aunt.| 
t09|1|Mia has a doll and a kite. She flies one toy outside. Which toy is it?|The doll.~The kite.~The puzzle.~The train.|1|Đồ chơi bay ngoài trời là diều.| 
t10|1|The hen has three chicks. Who is their mother?|The cow.~The duck.~The hen.~The goat.|2|Gà mái là mẹ của các gà con.| 
t11|1|A dolphin swims in the sea. Can it fly?|Yes, it can.~No, it cannot.|1|Cá heo bơi dưới biển, không bay.| 
t12|1|I eat cereal for breakfast and rice for lunch. What do I eat for lunch?|Cereal.~Rice.~Soup.~Bread.|1|Bữa trưa trong đoạn là cơm.| 
t13|1|A mango is yellow inside. An apple can be red. Which fruit can be red?|Mango.~Apple.~Banana.~Kiwi.|1|Đoạn nói táo có thể có màu đỏ.| 
t14|1|It is cold. Ben puts on his coat. Why?|To stay warm.~To go swimming.~To eat.~To draw.|0|Áo khoác giúp Ben giữ ấm.| 
t15|1|The cat sleeps on the sofa. Where is the cat?|In the garden.~On the sofa.~Under the bed.~At school.|1|Con mèo ngủ trên ghế sofa.| 
t16|1|Mia did not eat lunch. She wants food. How does she feel?|Thirsty.~Hungry.~Sleepy.~Scared.|1|Muốn ăn vì chưa ăn trưa là đói.| 
t17|1|The sky is gray and rain is falling. What is the weather like?|Sunny.~Rainy.~Snowy.~Windy.|1|Trời đang mưa nên chọn rainy.| 
t18|1|A vet helps sick animals. Who helps the animals?|A pilot.~A vet.~A cook.~A singer.|1|Bác sĩ thú y là vet.| 
t19|1|We go to school by bus. What do we ride?|A bike.~A bus.~A boat.~A plane.|1|Đoạn nói đi học bằng xe buýt.| 
t20|1|Dad buys bread at the bakery. What does he buy?|Bread.~Rice.~Milk.~Books.|0|Bố mua bánh mì.| 
t21|2|I wake up at six and eat breakfast at seven. What do I do first?|Eat breakfast.~Wake up.~Go to bed.~Watch TV.|1|Sáu giờ thức dậy trước bảy giờ ăn sáng.| 
t21|2|On Monday we have art. On Tuesday we have music. When do we have music?|Monday.~Tuesday.~Wednesday.~Sunday.|1|Âm nhạc diễn ra vào thứ Ba.| 
t21|2|My birthday is in July. My sister's is in May. Whose birthday is earlier?|Mine.~My sister's.~Both are the same.~Neither.|1|Tháng Năm đến trước tháng Bảy.| 
t21|2|A week has seven days. Monday is one of them. Is Monday a day?|Yes.~No.|0|Monday là một ngày trong tuần.| 
t21|2|Grandpa arrives at three o'clock. We eat at four. What happens first?|We eat.~Grandpa arrives.~We sleep.~We study.|1|Ba giờ ông đến trước bốn giờ ăn.| 
t11|2|An octopus has eight arms. A crab has two claws. Which has eight arms?|The crab.~The octopus.~The seal.~The clam.|1|Bạch tuộc có tám xúc tu.| 
t11|2|A ladybug sits on a leaf. An ant walks on the ground. Which insect is on the leaf?|The ant.~The ladybug.~The bee.~The beetle.|1|Bọ rùa ở trên lá.| 
t11|2|The snail moves slowly, but the cheetah runs fast. Which animal is fast?|The snail.~The cheetah.~Both.~Neither.|1|Báo săn chạy nhanh.| 
t11|2|A seahorse lives in water. A camel lives on land. Which lives in water?|The camel.~The seahorse.~Both.~Neither.|1|Cá ngựa sống dưới nước.| 
t11|2|A bat rests by day and flies at night. When does it fly?|In the morning.~At night.~At noon.~Never.|1|Dơi bay vào ban đêm.| 
t13|2|Mom puts peas in the soup and slices an onion. What does she slice?|Peas.~An onion.~A plum.~A pear.|1|Mẹ thái hành tây.| 
t13|2|I drink a mango smoothie after school. What is in my drink?|Mango.~Cabbage.~Pepper.~Rice.|0|Sinh tố xoài có xoài.| 
t13|2|The lemon is sour. The peach is sweet. Which fruit is sweet?|Lemon.~Peach.~Both.~Neither.|1|Đào được mô tả là ngọt.| 
t13|2|We have blueberries on oatmeal. What goes on the oatmeal?|Peas.~Blueberries.~Garlic.~Olives.|1|Việt quất được đặt lên cháo yến mạch.| 
t13|2|The avocado has a big seed. The strawberry has small seeds outside. Which has one big seed?|Avocado.~Strawberry.~Both.~Neither.|0|Quả bơ có một hạt lớn.| 
t15|2|I dry my hands with a towel. Then I hang it up. What do I hang?|A cup.~A towel.~A pan.~A plate.|1|Mình treo chiếc khăn sau khi lau tay.| 
t15|2|Dad puts soup in a bowl and water in a cup. Which holds water?|The bowl.~The cup.~The pot.~The tray.|1|Nước được rót vào cốc.| 
t15|2|The cake is in the oven. The pot is on the stove. Where is the cake?|In the oven.~In the pot.~On the stove.~On the tray.|0|Bánh nằm trong lò nướng.| 
t15|2|The broom is by the door. The bucket is under the sink. What is under the sink?|The broom.~The bucket.~The door.~The rug.|1|Chiếc xô ở dưới bồn rửa.| 
t15|2|My socks are in the drawer, and my coat is in the closet. Where is my coat?|In the drawer.~In the closet.~On the rug.~On the bed.|1|Áo khoác ở trong tủ quần áo.| 
t17|3|A river runs through the valley. We cross it on a bridge. What do we cross?|The forest.~The river.~The hill.~The sky.|1|Cây cầu bắc qua sông.| 
t17|3|We climbed a hill and saw an island in the lake. Where is the island?|In the lake.~On the hill.~In the forest.~In the sky.|0|Đảo nằm trong hồ.| 
t17|3|The tree has roots in the soil and leaves on its branches. Where are the roots?|On the branches.~In the soil.~In the sky.~In the pond.|1|Rễ cây ở trong đất.| 
t17|3|The desert is dry. The forest has many trees. Which place has many trees?|The desert.~The forest.~Both.~Neither.|1|Rừng có nhiều cây.| 
t17|3|We can hear the waterfall before we see it. What do we hear?|A waterfall.~A bird.~A drum.~A bus.|0|Đoạn nói nghe thấy thác nước.| 
t05|3|I cannot spell the word, so I open a dictionary. Why do I open it?|To count.~To find the word.~To paint.~To sleep.|1|Từ điển giúp tìm cách viết từ.| 
t05|3|We paint on Thursday and play music on Friday. What do we do on Thursday?|Paint.~Sing.~Swim.~Cook.|0|Thứ Năm chúng mình vẽ tranh.| 
t05|3|The teacher gives us a worksheet with four questions. How many questions are there?|Two.~Three.~Four.~Five.|2|Phiếu bài tập có bốn câu hỏi.| 
t05|3|I write a sentence in my notebook, then read it aloud. What do I do after writing?|Draw it.~Read it aloud.~Erase it.~Close the book.|1|Sau khi viết, mình đọc câu thành tiếng.| 
t05|3|Art is before lunch, and math is after lunch. Which class is earlier?|Math.~Art.~They start together.~Neither.|1|Mỹ thuật học trước bữa trưa.| 
t22|3|My brother plays chess while I practice the violin. Who plays the violin?|My brother.~I do.~Both of us.~Grandpa.|1|Người kể chuyện tập đàn vi ô lông.| 
t22|3|The flute is small. The drum is big. Which instrument is big?|The flute.~The drum.~Both.~Neither.|1|Trống được mô tả là lớn.| 
t22|3|We camp by the lake on Saturday and fish there on Sunday. When do we fish?|Friday.~Saturday.~Sunday.~Monday.|2|Câu cuối nói câu cá vào Chủ nhật.| 
t22|3|Mia likes origami. She folds a paper bird. What does she make?|A paper bird.~A clay cat.~A kite.~A wooden boat.|0|Mia gấp một con chim bằng giấy.| 
t22|3|My stamp collection has ten stamps. I add one. How many do I have now?|Nine.~Ten.~Eleven.~Twelve.|2|Mười tem thêm một là mười một.| 
t23|3|The soup is salty, so Ben drinks water. How does the soup taste?|Sweet.~Sour.~Salty.~Bitter.|2|Súp được mô tả là mặn.| 
t23|3|The wide bridge is safe for two bikes. The narrow bridge is for one. Which bridge fits two bikes?|The wide bridge.~The narrow bridge.~Both.~Neither.|0|Cầu rộng đủ chỗ cho hai xe.| 
t23|3|Lily washes her dirty shoes. Now they are neat. What were the shoes before washing?|Neat.~Dirty.~Bright.~New.|1|Trước khi giặt, giày bị bẩn.| 
t23|3|The shell is smooth, but the bark is rough. What feels rough?|The shell.~The bark.~Both.~Neither.|1|Vỏ cây được mô tả là thô ráp.| 
t23|3|The room is dark until Dad turns on a bright lamp. What makes the room lighter?|The lamp.~The curtain.~The rug.~The closet.|0|Đèn sáng làm căn phòng sáng hơn.| 
'@ },
@{ type='Q9'; skill='reading:picture_cloze'; rows=@'
t10|1|Look at the picture. The ___ says moo.|cow~goat~horse~duck|0|Con bò kêu moo.|cow
t10|1|Look at the picture. The ___ has long ears.|rabbit~cat~fish~hen|0|Con thỏ có đôi tai dài.|rabbit
t11|1|Look at the picture. An ___ has eight arms.|octopus~crab~seal~shrimp|0|Bạch tuộc có tám xúc tu.|octopus
t11|1|Look at the picture. The ___ walks sideways.|crab~whale~eagle~snail|0|Con cua thường đi ngang.|crab
t11|1|Look at the picture. A ___ swims near the coral.|seahorse~camel~bat~goose|0|Cá ngựa bơi gần san hô.|seahorse
t11|1|Look at the picture. The ___ floats in the sea.|jellyfish~grasshopper~turkey~peacock|0|Con sứa trôi nổi dưới biển.|jellyfish
t11|1|Look at the picture. A ___ has five arms.|starfish~lobster~shark~goat|0|Sao biển thường có năm cánh tay.|starfish
t11|1|Look at the picture. The ___ is on a rock.|seal~eagle~ant~fox|0|Hải cẩu ở trên tảng đá.|seal
t11|1|Look at the picture. A ___ carries a crumb.|ant~spider~owl~deer|0|Con kiến tha mẩu bánh vụn.|ant
t11|1|Look at the picture. The ___ has spots on its back.|ladybug~snail~fly~worm|0|Bọ rùa có những đốm trên lưng.|ladybug
t11|1|Look at the picture. A ___ makes a web.|spider~butterfly~goose~whale|0|Con nhện giăng tơ.|spider
t11|1|Look at the picture. The ___ hops on the grass.|grasshopper~dolphin~penguin~snake|0|Châu chấu nhảy trên cỏ.|grasshopper
t11|2|Look at the picture. The ___ flies over the pond.|dragonfly~starfish~clam~camel|0|Chuồn chuồn bay trên mặt ao.|dragonfly
t11|2|Look at the picture. A ___ eats a leaf.|caterpillar~seal~lobster~frog|0|Sâu bướm ăn lá.|caterpillar
t11|2|Look at the picture. A ___ carries its shell.|snail~bat~eagle~rhino|0|Ốc sên mang chiếc vỏ trên lưng.|snail
t11|2|Look at the picture. The ___ sleeps upside down.|bat~deer~kangaroo~fox|0|Con dơi ngủ treo ngược.|bat
t11|2|Look at the picture. The ___ has colorful tail feathers.|peacock~ostrich~turkey~eagle|0|Con công có lông đuôi nhiều màu.|peacock
t11|2|Look at the picture. A ___ walks in the desert.|camel~seal~penguin~frog|0|Lạc đà đi trong sa mạc.|camel
t11|2|Look at the picture. The ___ has a horn on its nose.|rhino~zebra~hippo~lion|0|Tê giác có sừng trên mũi.|rhino
t11|2|Look at the picture. A ___ can run very fast.|cheetah~turtle~snail~clam|0|Báo săn chạy rất nhanh.|cheetah
t13|2|Look at the picture. Mom cuts an ___ for soup.|onion~plum~apricot~avocado|0|Hành tây được thái để nấu súp.|onion
t13|2|Look at the picture. The ___ has many green leaves.|cabbage~corn~potato~peach|0|Bắp cải có nhiều lá xanh.|cabbage
t13|2|Look at the picture. Green ___ are in the bowl.|peas~grapes~cherries~beans|0|Đậu Hà Lan tròn và xanh trong bát.|peas
t13|2|Look at the picture. This ___ looks like a little tree.|broccoli~cucumber~beet~radish|0|Bông cải xanh giống một cái cây nhỏ.|broccoli
t13|2|Look at the picture. A ___ is long and green.|cucumber~pumpkin~onion~lime|0|Dưa leo dài và xanh.|cucumber
t13|2|Look at the picture. The ___ is orange inside.|pumpkin~cabbage~lettuce~garlic|0|Bí đỏ có ruột màu cam.|pumpkin
t13|2|Look at the picture. Dad cuts a ___ into slices.|mushroom~yogurt~oatmeal~tea|0|Nấm có thể được thái thành lát.|mushroom
t13|2|Look at the picture. The ___ is a dark red root.|beet~spinach~celery~pepper|0|Củ dền là loại củ màu đỏ đậm.|beet
t13|2|Look at the picture. A ___ is small and purple.|plum~watermelon~pineapple~coconut|0|Quả mận nhỏ và thường màu tím.|plum
t13|2|Look at the picture. A ___ has green skin and a big seed.|avocado~strawberry~cherry~lemon|0|Quả bơ có vỏ xanh và hạt lớn.|avocado
t15|2|Look at the picture. I eat soup with a ___.|spoon~fork~plate~knife|0|Thìa dùng để ăn súp.|spoon
t15|2|Look at the picture. The ___ has four prongs.|fork~spoon~bowl~cup|0|Nĩa thường có bốn đầu nhọn.|fork
t15|2|Look at the picture. Rice is in the ___.|bowl~jar~tray~kettle|0|Cơm được đựng trong bát.|bowl
t15|2|Look at the picture. I drink from a ___.|cup~pan~pot~plate|0|Cốc là vật dùng để uống.|cup
t15|2|Look at the picture. The cake is on a ___.|plate~towel~broom~curtain|0|Bánh được đặt trên đĩa.|plate
t15|2|Look at the picture. A ___ hangs in the bathroom.|towel~drawer~stove~oven|0|Khăn lau thường treo trong phòng tắm.|towel
t15|2|Look at the picture. The soup cooks in a ___.|pot~rug~jar~bottle|0|Nồi dùng để nấu súp.|pot
t15|2|Look at the picture. The egg cooks in a ___.|pan~closet~bucket~broom|0|Chảo dùng để chiên trứng.|pan
t15|2|Look at the picture. The cake bakes in an ___.|oven~apron~drawer~soap|0|Lò nướng dùng để nướng bánh.|oven
t15|2|Look at the picture. The ___ is on the teapot.|lid~rug~fork~broom|0|Nắp đậy ở trên ấm trà.|lid
t17|3|Look at the picture. The ___ flows past the town.|river~hill~sky~leaf|0|Sông là dòng nước chảy qua thị trấn.|river
t17|3|Look at the picture. Snow sits on the ___.|mountain~pond~grass~soil|0|Tuyết có thể phủ trên núi.|mountain
t17|3|Look at the picture. The ___ is blue and full of clouds.|sky~river~forest~desert|0|Bầu trời có mây và màu xanh.|sky
t17|3|Look at the picture. A bird sits in the ___.|tree~lake~stone~sea|0|Chim đậu trên cây.|tree
t17|3|Look at the picture. Ducks swim in the ___.|lake~desert~forest~hill|0|Vịt bơi trong hồ.|lake
t17|3|Look at the picture. Water falls over the rocks at a ___.|waterfall~valley~island~branch|0|Thác nước đổ qua những tảng đá.|waterfall
t17|3|Look at the picture. We climb the green ___.|hill~river~pond~soil|0|Đồi xanh là nơi có thể leo lên.|hill
t17|3|Look at the picture. The boat reaches an ___.|island~forest~desert~branch|0|Đảo là vùng đất được nước bao quanh.|island
t17|3|Look at the picture. Tall trees fill the ___.|forest~sea~pond~sky|0|Rừng có nhiều cây cao.|forest
t17|3|Look at the picture. The ___ has sand and little rain.|desert~lake~river~valley|0|Sa mạc có cát và rất ít mưa.|desert
t05|3|Look at the picture. I use a ___ to find a word.|dictionary~calendar~worksheet~ruler|0|Từ điển giúp tra từ.|dictionary
t05|3|Look at the picture. We mark today's date on the ___.|calendar~textbook~notebook~board|0|Lịch cho biết ngày tháng.|calendar
t22|3|Look at the picture. My sister plays the ___.|violin~flute~trumpet~drum|0|Đàn vi ô lông có dây và được kéo bằng vĩ.|violin
t22|3|Look at the picture. The ___ has a long narrow body.|flute~guitar~keyboard~drum|0|Sáo là nhạc cụ dài, thổi bằng hơi.|flute
t22|3|Look at the picture. The ___ has black and white keys.|keyboard~violin~trumpet~flute|0|Đàn phím điện tử có phím đen và trắng.|keyboard
t22|3|Look at the picture. We fold a paper bird in ___.|origami~chess~fishing~camping|0|Origami là nghệ thuật gấp giấy.|origami
t23|3|Look at the picture. The girl has ___ hair.|curly~straight~short~gray|0|Mái tóc trong tranh xoăn.|curly
t23|3|Look at the picture. The bridge is very ___.|narrow~wide~long~strong|0|Cây cầu trong tranh hẹp.|narrow
t23|3|Look at the picture. This stone feels ___.|rough~smooth~soft~wet|0|Bề mặt đá trong tranh thô ráp.|rock
t23|3|Look at the picture. The path is ___ for two bikes.|wide~narrow~short~new|0|Lối đi trong tranh rộng đủ cho hai xe.|road
'@ },
@{ type='Q6'; skill='grammar:choice'; rows=@'
t01|1|___ name is Lily.|My~Me~I~Mine|0|My đứng trước danh từ name.| 
t01|1|How ___ you?|is~am~are~be|2|You đi với are trong câu hỏi thăm.| 
t02|1|I am ___ years old.|six~sixth~sixty~sixes|0|Tuổi dùng số đếm six.| 
t02|1|I have ___ pencils.|two~second~twice~too|0|Two là số đếm đứng trước pencils.| 
t03|1|The banana is ___.|blue~yellow~purple~gray|1|Chuối chín thường có màu vàng.| 
t04|1|A ball is ___.|square~round~triangle~long|1|Quả bóng có dạng tròn.| 
t05|1|This is ___ eraser.|a~an~two~some|1|Eraser bắt đầu bằng âm nguyên âm nên dùng an.| 
t05|1|I write with a ___.|ruler~pencil~chair~door|1|Pencil là đồ dùng để viết.| 
t06|1|Please ___ your book.|opens~opening~open~opened|2|Sau please dùng động từ nguyên mẫu open.| 
t07|1|I have two ___.|foot~foots~feet~feets|2|Số nhiều bất quy tắc của foot là feet.| 
t08|1|She is my ___.|brother~sister~dad~uncle|1|She chỉ người nữ nên sister phù hợp.| 
t09|1|A kite can ___.|fly~swim~read~sing|0|Diều có thể bay.| 
t10|1|A cow lives on a ___.|library~farm~hospital~beach|1|Bò là con vật sống ở nông trại.| 
t11|1|An octopus has ___ arms.|two~four~six~eight|3|Bạch tuộc có tám xúc tu.| 
t12|1|I eat soup with a ___.|fork~spoon~knife~cup|1|Spoon dùng để ăn súp.| 
t13|1|I have ___ onion.|a~an~the~two|1|Onion bắt đầu bằng âm nguyên âm nên dùng an.| 
t14|1|I wear ___ on my feet.|hats~shoes~gloves~scarves|1|Shoes là giày mang ở chân.| 
t15|1|The cat is ___ the box.|in~at~by~to|0|In chỉ vị trí ở trong hộp.| 
t16|1|I am ___ because I need water.|hungry~thirsty~sleepy~angry|1|Thirsty nghĩa là khát nước.| 
t17|1|It is ___ today; take an umbrella.|sunny~rainy~hot~dry|1|Rainy nghĩa là trời mưa.| 
t18|1|A doctor works in a ___.|park~hospital~farm~bakery|1|Bác sĩ làm việc ở bệnh viện.| 
t19|1|We go to school ___ bus.|on~at~by~in|2|By bus là cách nói đi bằng xe buýt.| 
t20|1|We read books at the ___.|library~market~bakery~pool|0|Library là thư viện, nơi đọc sách.| 
t21|1|I brush my teeth in the ___.|morning~mountain~market~museum|0|In the morning chỉ thời gian buổi sáng.| 
t22|1|Can you swim? Yes, I ___.|do~am~can~have|2|Câu trả lời ngắn cho Can you...? dùng can.| 
t23|1|A mouse is ___ than an elephant.|bigger~smaller~taller~heavier|1|Chuột nhỏ hơn voi nên dùng smaller.| 
t24|1|___ are my books.|This~That~These~A|2|These đi với danh từ số nhiều books.| 
t02|2|The month after April is ___.|March~May~June~July|1|May là tháng ngay sau April.| 
t02|2|The day after Monday is ___.|Sunday~Tuesday~Thursday~Friday|1|Tuesday là thứ ngay sau Monday.| 
t02|2|A year has ___ months.|seven~ten~twelve~twenty|2|Một năm có mười hai tháng.| 
t02|2|The ___ child is at the front of the line.|first~one~once~four|0|First chỉ vị trí đứng đầu.| 
t05|2|I look up a word in a ___.|dictionary~calendar~notebook~worksheet|0|Dictionary là từ điển dùng để tra từ.| 
t05|2|We have ___ when we paint pictures.|math~art~music~science|1|Art là môn mỹ thuật.| 
t05|2|We play outside at ___.|recess~dinner~night~bedtime|0|Recess là giờ nghỉ giữa buổi học.| 
t06|2|Please ___ your hand before you speak.|rise~raise~wake~lifted|1|Raise your hand nghĩa là giơ tay.| 
t08|2|My mom's mother is my ___.|aunt~cousin~grandmother~sister|2|Mẹ của mẹ là bà ngoại.| 
t10|2|A ladybug is an ___.|insect~bird~fish~flower|0|Bọ rùa thuộc nhóm côn trùng.| 
t11|2|A seahorse lives in the ___.|desert~sea~forest~sky|1|Cá ngựa sống dưới biển.| 
t12|2|The lemon tastes ___.|sweet~salty~sour~spicy|2|Chanh có vị chua.| 
t13|2|A ___ is a green vegetable with many leaves.|cabbage~plum~pear~lime|0|Cabbage là bắp cải nhiều lá xanh.| 
t15|2|I put the ___ on the jar to close it.|tray~lid~rug~fork|1|Lid là nắp của chiếc lọ.| 
t17|2|A river flows through a ___.|valley~closet~kitchen~classroom|0|Valley là thung lũng mà sông có thể chảy qua.| 
t20|2|We buy bread at a ___.|bakery~bank~hospital~museum|0|Bakery là tiệm bánh.| 
t21|2|I make my ___ after I get up.|table~bed~chair~door|1|Make my bed nghĩa là dọn giường.| 
t22|2|My sister plays the ___.|violin~chess~checkers~origami|0|Violin là nhạc cụ để chơi.| 
t23|2|The path is too ___ for two bikes.|wide~narrow~bright~sweet|1|Narrow nghĩa là hẹp.| 
t24|2|The bag is ___ the chair, not on it.|under~over~into~toward|0|Under nghĩa là ở dưới.| 
t02|3|The ___ month of the year is March.|one~first~three~third|3|March là tháng thứ ba nên dùng third.| 
t05|3|I write a ___, not just one word.|sentence~letter~shape~number|0|Sentence là một câu gồm nhiều từ.| 
t10|3|A caterpillar may become a ___.|butterfly~spider~crab~snail|0|Sâu bướm phát triển thành bướm.| 
t11|3|A flamingo often stands on ___ leg.|one~two~three~four|0|Hồng hạc thường đứng bằng một chân.| 
t12|3|I use ___ to eat noodles.|a plate~chopsticks~a kettle~a lid|1|Chopsticks là đũa dùng để gắp mì.| 
t13|3|The ___ has a large seed in the middle.|avocado~blueberry~grape~cherry|0|Quả bơ có một hạt lớn ở giữa.| 
t15|3|The curtain hangs in front of the ___.|window~floor~sink~bed|0|Rèm cửa thường treo trước cửa sổ.| 
t17|3|The roots take water from the ___.|sky~soil~branch~flower|1|Rễ cây hút nước từ đất trồng.| 
t21|3|Please ___ the milk into my cup.|peel~pour~fold~slice|1|Pour nghĩa là rót chất lỏng.| 
t22|3|In chess, players move pieces on a ___.|board~drum~spoon~kettle|0|Cờ vua chơi bằng quân cờ trên bàn cờ.| 
t23|3|The rock feels ___, but the shell feels smooth.|rough~sweet~polite~fresh|0|Rough là thô ráp, trái với smooth.| 
t24|3|___ two cups on the tray.|There is~There are~It is~This is|1|Two cups số nhiều nên dùng There are.| 
'@ }
)

$expected=@{ Q5=60; Q6=60; Q9=60; Q10=60; Q11=60 }
foreach($set in $sets){
  $rows=@($set.rows.Trim().Split("`n") | Where-Object { $_.Trim() })
  Write-Host "$($set.type): $($rows.Count)"
  if($rows.Count -ne $expected[$set.type]){ throw "$($set.type) count $($rows.Count), expected 60" }
  $items=[System.Collections.Generic.List[object]]::new()
  for($i=0;$i -lt $rows.Count;$i++){
    $p=$rows[$i].Trim().Split('|')
    if($p.Count -ne 7){throw "Bad $($set.type) row $($i+1): $($rows[$i])"}
    $options=@($p[3].Split('~'))
    $answer=[int]$p[4]
    if($options.Count -lt 2 -or $answer -ge $options.Count -or $answer -lt 0){throw "Invalid options $($set.type) $($i+1)"}
    $image=$null
    if($p[6].Trim()){ $image="img/words/$($p[6].Trim()).webp" }
    $items.Add([ordered]@{id=("q{0}_{1:d4}" -f $set.type.Substring(1),($i+1));type=$set.type;topic=$p[0];level=[int]$p[1];skill=$set.skill;stem=$p[2];image=$image;audio=$null;options=$options;answer=$answer;explainVi=$p[5]})
  }
  $path=Join-Path $outDir ($set.type.ToLowerInvariant()+'.json')
  [IO.File]::WriteAllText($path,(ConvertTo-Json -InputObject $items.ToArray() -Depth 6),[Text.UTF8Encoding]::new($false))
  Write-Host "Wrote $path"
}
