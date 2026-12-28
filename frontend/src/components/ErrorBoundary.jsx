import { Component } from 'react'
import styled from 'styled-components'
import { Button } from './ui/Button.jsx'
import { Card } from './ui/Card.jsx'

const Wrap = styled(Card)`text-align:center;padding:40px 24px;margin:24px auto;max-width:480px;`
const Title = styled.h2`margin:0 0 8px;`
const Text = styled.p`color:${({theme})=>theme.muted};margin:0 0 20px;line-height:1.5;`
const Row = styled.div`display:flex;gap:10px;justify-content:center;flex-wrap:wrap;`

export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.error(error) }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <Wrap>
        <Title>משהו השתבש</Title>
        <Text>הדף נתקל בשגיאה. הנתונים שלך בטוחים, נסה שוב או רענן את הדף.</Text>
        <Row>
          <Button onClick={() => this.setState({ failed: false })}>נסה שוב</Button>
          <Button $variant="ghost" onClick={() => window.location.reload()}>רענון הדף</Button>
        </Row>
      </Wrap>
    )
  }
}
