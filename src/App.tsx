import { useMemo, useState } from "react"
import { ArrowRight, CircleHelp, RotateCcw, Signpost } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { MODES, MOVE_LABEL, PLACES, findRoute, type Mode, type Place } from "@/route"

const minutes = (sec: number) => Math.max(1, Math.round(sec / 60))

export default function App() {
  const [from, setFrom] = useState<Place | null>(null)
  const [to, setTo] = useState<Place | null>(null)
  const [mode, setMode] = useState<Mode | null>(null)
  const [stepIndex, setStepIndex] = useState(0)
  const [lostOpen, setLostOpen] = useState(false)

  const route = useMemo(() => (from && to && mode ? findRoute(from, to, mode) : null), [from, to, mode])
  const total = route?.reduce((s, x) => s + x.sec, 0) ?? 0
  const label = (p: Place | null) => PLACES.find((x) => x.id === p)?.label ?? ""

  const reset = () => {
    setFrom(null)
    setTo(null)
    setMode(null)
    setStepIndex(0)
    setLostOpen(false)
  }
  const goStep = (i: number) => {
    setStepIndex(i)
    setLostOpen(false)
  }

  const tap = from === null ? 1 : to === null ? 2 : mode === null ? 3 : null
  const arrived = route !== null && stepIndex >= route.length

  return (
    <div className="min-h-svh bg-muted/40">
      <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-5">
        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">예시 역 구조 · 실제 역과 다를 수 있음</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">지금 할 일 하나</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            큰 환승역에서 개찰구를 나와 첫 갈림길에 멈췄을 때. 지도 대신, 지금 따라갈 표지판 글자 하나만 알려 드립니다.
          </p>
        </header>

        {tap !== null && (
          <Card className="border-2 border-primary shadow-md">
            <CardHeader>
              <CardDescription className="text-sm font-semibold text-primary">
                지금 할 일 · {tap}/3번째 누르기
              </CardDescription>
              <CardTitle className="text-xl leading-snug">
                {tap === 1 && "지금 어디서 오셨나요? 하나만 누르세요"}
                {tap === 2 && "어디로 가세요? 하나만 누르세요"}
                {tap === 3 && "어떤 길로 갈까요?"}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {tap === 1 &&
                PLACES.filter((p) => p.asStart).map((p) => (
                  <Button key={p.id} size="lg" variant="outline" className="h-14 justify-between text-base" onClick={() => setFrom(p.id)}>
                    {p.label}
                    <span className="text-sm text-muted-foreground">{p.en}</span>
                  </Button>
                ))}
              {tap === 2 &&
                PLACES.filter((p) => p.id !== from).map((p) => (
                  <Button key={p.id} size="lg" variant="outline" className="h-14 justify-between text-base" onClick={() => setTo(p.id)}>
                    {p.label}
                    <span className="text-sm text-muted-foreground">{p.en}</span>
                  </Button>
                ))}
              {tap === 3 &&
                MODES.map((m) => (
                  <Button
                    key={m.id}
                    size="lg"
                    variant="outline"
                    className="h-16 flex-col items-start gap-0.5 text-base"
                    onClick={() => {
                      setMode(m.id)
                      goStep(0)
                    }}
                  >
                    {m.label}
                    <span className="text-sm font-normal text-muted-foreground">{m.hint}</span>
                  </Button>
                ))}
              {tap > 1 && (
                <Button variant="ghost" className="mt-1 self-start" onClick={reset}>
                  <RotateCcw /> 처음부터
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {tap === null && route === null && (
          <Alert variant="destructive">
            <AlertTitle>이 조건으로 갈 수 있는 길이 예시 데이터에 없습니다</AlertTitle>
            <AlertDescription>
              <p>가까운 역무원에게 이 화면을 보여 주시거나, 길 조건을 바꿔 보세요.</p>
              <Button variant="outline" className="mt-2" onClick={reset}>
                <RotateCcw /> 다시 고르기
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {route !== null && !arrived && (
          <Card className="border-2 border-primary shadow-md">
            <CardHeader className="gap-2">
              <div className="flex items-center justify-between gap-2">
                <CardDescription className="text-sm font-semibold text-primary">
                  지금 할 일 · {stepIndex + 1}/{route.length}단계
                </CardDescription>
                <Badge variant="outline">{MOVE_LABEL[route[stepIndex].move]}</Badge>
              </div>
              <Progress value={(stepIndex / route.length) * 100} aria-label="진행" />
              <CardTitle className="text-xl leading-snug">{route[stepIndex].action}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="rounded-lg bg-primary p-4 text-primary-foreground">
                <p className="flex items-center gap-1.5 text-xs font-medium opacity-90">
                  <Signpost className="size-4" /> 이 글자가 적힌 표지판을 따라가세요
                </p>
                <p className="mt-1 text-2xl font-bold">{route[stepIndex].sign.ko}</p>
                <p className="text-lg font-medium opacity-90">{route[stepIndex].sign.en}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                도착하면: {route[stepIndex].floor} · 약 {minutes(route[stepIndex].sec)}분 (예시)
              </p>
              {lostOpen && (
                <Alert>
                  <CircleHelp />
                  <AlertTitle>표지판이 안 보일 때</AlertTitle>
                  <AlertDescription>{route[stepIndex].ifLost}</AlertDescription>
                </Alert>
              )}
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <Button size="lg" className="h-14 text-base" onClick={() => goStep(stepIndex + 1)}>
                  했어요, 다음 <ArrowRight />
                </Button>
                <Button size="lg" variant="outline" className="h-14 text-base" onClick={() => setLostOpen((v) => !v)}>
                  안 보여요
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {route !== null && arrived && (
          <Card className="border-2 border-primary shadow-md">
            <CardHeader>
              <CardDescription className="text-sm font-semibold text-primary">도착</CardDescription>
              <CardTitle className="text-xl">{label(to)}에 도착했습니다</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button size="lg" className="h-12" onClick={reset}>
                <RotateCcw /> 새로 찾기
              </Button>
              <Button size="lg" variant="outline" className="h-12" onClick={() => goStep(0)}>
                처음 단계 다시 보기
              </Button>
            </CardContent>
          </Card>
        )}

        {route !== null && route.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {label(from)} → {label(to)}
              </CardTitle>
              <CardDescription>
                {MODES.find((m) => m.id === mode)?.label} · {route.length}단계 · 약 {minutes(total)}분 (예시)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="flex flex-col gap-1">
                {route.map((s, i) => (
                  <li key={i}>
                    <Button
                      variant={i === stepIndex ? "secondary" : "ghost"}
                      className="h-auto w-full justify-start gap-3 py-2 text-left whitespace-normal"
                      aria-current={i === stepIndex ? "step" : undefined}
                      onClick={() => goStep(i)}
                    >
                      <span className={i < stepIndex ? "text-muted-foreground line-through" : ""}>
                        <span className="font-semibold">{i + 1}.</span> 「{s.sign.ko}」 표지판 · {MOVE_LABEL[s.move]}
                      </span>
                    </Button>
                  </li>
                ))}
              </ol>
              <Separator className="my-3" />
              <Button variant="ghost" onClick={reset}>
                <RotateCcw /> 다시 고르기
              </Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">이 도구에 대해</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible>
              <AccordionItem value="who">
                <AccordionTrigger>누구의 어떤 순간인가</AccordionTrigger>
                <AccordionContent className="flex flex-col gap-2 leading-relaxed">
                  <p>
                    큰 환승역에 처음 온 사람이라면 외국인·어르신·짐 많은 사람·시간에 쫓기는 사람 누구나, 지하철이나 버스에서
                    내려 개찰구를 나온 직후 첫 갈림길에서 "어느 표지판을 따라가야 하지?" 하고 멈춥니다. 표지판은 많은데 내가
                    따라갈 글자가 무엇인지 모르는 것이 문제입니다.
                  </p>
                  <p>한 사람의 한 순간보다, 여러 사람이 공통으로 겪는 이 순간을 넓게 풀었습니다.</p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="why">
                <AccordionTrigger>왜 지도가 아니라 표지판 글자인가</AccordionTrigger>
                <AccordionContent className="flex flex-col gap-2 leading-relaxed">
                  <p>
                    지도 앱과 역 안내도는 층별 평면도를 보여 줍니다. 그런데 처음 온 사람은 지금 내가 평면도의 어디에, 어느 쪽을
                    보고 서 있는지 맞추지 못해 멈춥니다. 실내에서는 GPS 위치도 잘 맞지 않습니다.
                  </p>
                  <p>
                    그래서 위치를 맞추게 하지 않고, 천장에 걸린 표지판의 글자(한국어·영어)를 한 단계에 하나씩만 보여 줍니다.
                    눈앞의 표지판과 화면의 글자를 대조하면 되므로 지도를 읽지 못해도 따라갈 수 있습니다.
                  </p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="scope">
                <AccordionTrigger>하지 않은 것과 한계</AccordionTrigger>
                <AccordionContent>
                  <ul className="flex list-disc flex-col gap-1 pl-5 leading-relaxed">
                    <li>저장·기록을 하지 않습니다. 고른 내용은 화면을 닫으면 사라지고, 어디에도 보내지 않습니다.</li>
                    <li>역 구조·표지판 문구·소요 시간은 모두 가상의 예시입니다. 실제 역(서울역 등)과 다를 수 있습니다.</li>
                    <li>실시간 열차 시각·타는 곳 번호·엘리베이터 고장 정보는 없습니다. 타는 곳 번호는 역 전광판에서 확인하게 합니다.</li>
                    <li>내 위치를 자동으로 찾지 않습니다. 출발지는 직접 누릅니다.</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="impact">
                <AccordionTrigger>무엇이 얼마나 달라지나 (추정)</AccordionTrigger>
                <AccordionContent className="flex flex-col gap-2 leading-relaxed">
                  <p>
                    누르는 횟수는 세 번(출발지 → 도착지 → 길 조건)으로 고정입니다. 그 뒤로는 한 화면에 할 일 하나와 따라갈
                    표지판 글자 하나만 나옵니다.
                  </p>
                  <p>
                    추정: 갈림길에서 멈춰 표지판을 훑는 시간과 잘못 든 길을 되돌아오는 횟수가 줄어듭니다. 아직 실측한 값은
                    없습니다.
                  </p>
                  <p>
                    측정 방법: 이 역에 처음 온 참가자에게 같은 목적지(예: 1호선 → KTX 타는 곳)를 주고, 지도 앱을 쓴 무리와 이
                    화면을 쓴 무리의 도착 시간과 "멈춤·되돌아감" 횟수를 비교합니다. 이 화면 무리의 되돌아감 횟수가 줄지 않으면
                    실패로 판정합니다.
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        <p className="pb-4 text-center text-xs text-muted-foreground">예시 데이터로 만든 시연용 화면입니다 · 코드 MIT</p>
      </main>
    </div>
  )
}
