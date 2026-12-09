import { Component } from 'react'

/** If a section ever throws, keep the rest of the site working and try that section again. */
export class SafeSection extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.error('Section error (recovered):', error)
    clearTimeout(this.retry)
    this.retry = setTimeout(() => this.setState({ failed: false }), 300)
  }
  componentWillUnmount() {
    clearTimeout(this.retry)
  }
  render() {
    if (!this.state.failed) return this.props.children
    return <div style={{ minHeight: this.props.minHeight ?? '100svh' }} />
  }
}
