// GitHub Pages Static Cloud Preview Runtime
// Active ONLY on static Pages hosts (*.github.io / ramlokesh.me) or when VITE_STATIC_PAGES === 'true'.
// Local dev (:5173) and Master Gateway (:8000) bypass this completely and call live Spring/Python backends.

export function isStaticPagesMode(): boolean {
  if (import.meta.env.VITE_STATIC_PAGES === 'true') {
    return true;
  }
  if (typeof window !== 'undefined') {
    const h = window.location.hostname.toLowerCase();
    return h.endsWith('.github.io') || h === 'ramlokesh.me' || h === 'www.ramlokesh.me';
  }
  return false;
}

const DEMO_PROJECTS = [
  {
    id: 'proj-blue-green-01',
    organizationId: 'default-org',
    name: 'Blue & Green Release Platform',
    slug: 'blue-and-green',
    description:
      'Real-world Zero-Downtime Blue/Green Deployment with live Ingress load balancer (:80), Jenkins CI/CD (:8085), AWS Terraform IaC, Docker containers, Ansible automation, Prometheus, Grafana, and Nagios monitoring.',
    visibility: 'public',
    runtimeType: 'python',
    entryPoint: 'app/app.py',
    gitRepoName: 'forkline',
    jenkinsJob: 'blue-green-deployment',
    prometheusJob: 'blue-app,green-app',
    grafanaUid: 'blue-green-production',
    active: true,
    createdAt: '2026-11-19T19:37:00Z'
  }
];

const TERRAFORM_RESOURCES = [
  { module: 'module.ec2_app', type: 'aws_instance', name: 'main', provider: 'aws', id: 'i-0dfc90dc59ba20b95', arn: '', mode: 'managed' },
  { module: 'module.ecr', type: 'aws_ecr_repository', name: 'main', provider: 'aws', id: 'cloud-release-platform', arn: 'arn:aws:ecr:us-east-1:036281891115:repository/cloud-release-platform', mode: 'managed' },
  { module: 'module.ecr', type: 'aws_ecr_lifecycle_policy', name: 'main', provider: 'aws', id: 'cloud-release-platform', arn: '', mode: 'managed' },
  { module: 'module.iam', type: 'aws_iam_role', name: 'ec2_role', provider: 'aws', id: 'cloud-release-platform-dev-ec2-role', arn: 'arn:aws:iam::036281891115:role/cloud-release-platform-dev-ec2-role', mode: 'managed' },
  { module: 'module.iam', type: 'aws_iam_instance_profile', name: 'ec2_profile', provider: 'aws', id: 'cloud-release-platform-dev-ec2-profile', arn: '', mode: 'managed' },
  { module: 'module.iam', type: 'aws_iam_role_policy', name: 'ecr_pull', provider: 'aws', id: 'cloud-release-platform-dev-ec2-role:cloud-release-platform-dev-ecr-pull', arn: '', mode: 'managed' },
  { module: 'module.iam', type: 'aws_iam_role_policy', name: 'cloudwatch_logs', provider: 'aws', id: 'cloud-release-platform-dev-ec2-role:cloud-release-platform-dev-cloudwatch-logs', arn: '', mode: 'managed' },
  { module: 'module.iam', type: 'aws_iam_role_policy_attachment', name: 'ssm_managed_instance', provider: 'aws', id: 'arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_vpc', name: 'main', provider: 'aws', id: 'vpc-0656ec21fddfde6ab', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_internet_gateway', name: 'main', provider: 'aws', id: 'igw-016f8df6be6c2b9db', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_subnet', name: 'public[0]', provider: 'aws', id: 'subnet-0dc1d138ed938e2dc', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_subnet', name: 'public[1]', provider: 'aws', id: 'subnet-045ac08a8b7a4174f', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_subnet', name: 'private[0]', provider: 'aws', id: 'subnet-033cfe280b8240e3f', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_subnet', name: 'private[1]', provider: 'aws', id: 'subnet-036cbef03af865eed', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_eip', name: 'nat', provider: 'aws', id: 'eipalloc-0aa9c254692199bc9', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_nat_gateway', name: 'main', provider: 'aws', id: 'nat-0e9d5ef22e6be56a1', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_route_table', name: 'public', provider: 'aws', id: 'rtb-08108cdc8460c0941', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_route_table', name: 'private', provider: 'aws', id: 'rtb-03692378c3168cca1', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_route_table_association', name: 'public[0]', provider: 'aws', id: 'rtbassoc-039021adbfb592ef2', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_route_table_association', name: 'public[1]', provider: 'aws', id: 'rtbassoc-0f2ad331d4fd47842', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_route_table_association', name: 'private[0]', provider: 'aws', id: 'rtbassoc-0966fffee547ab350', arn: '', mode: 'managed' },
  { module: 'module.vpc', type: 'aws_route_table_association', name: 'private[1]', provider: 'aws', id: 'rtbassoc-07b3239b559f87dc5', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_security_group', name: 'alb', provider: 'aws', id: 'sg-0e680a8f2c423e3fc', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_security_group', name: 'app', provider: 'aws', id: 'sg-0b3ca0d71270071d7', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_security_group', name: 'monitoring', provider: 'aws', id: 'sg-002350816f06903c2', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_security_group', name: 'bastion', provider: 'aws', id: 'sg-07a176652a3354270', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'alb_http', provider: 'aws', id: 'sgr-07caaa02d7e8f3315', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'alb_https', provider: 'aws', id: 'sgr-07a0494da1617de6f', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_egress_rule', name: 'alb_all_outbound', provider: 'aws', id: 'sgr-0632a816b6eaf9054', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'app_from_alb', provider: 'aws', id: 'sgr-07390982e13f893fa', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'app_ssh_from_bastion', provider: 'aws', id: 'sgr-0384587c6da75e968', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_egress_rule', name: 'app_all_outbound', provider: 'aws', id: 'sgr-0a47a3598fe796be7', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'bastion_ssh', provider: 'aws', id: 'sgr-00368baa5f997bd94', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_egress_rule', name: 'bastion_all_outbound', provider: 'aws', id: 'sgr-0cf0e43b2352b2e83', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'monitoring_prometheus', provider: 'aws', id: 'sgr-0100c424346d2a06d', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'monitoring_grafana', provider: 'aws', id: 'sgr-0c41fbd70cbea2c32', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'monitoring_node_exporter', provider: 'aws', id: 'sgr-021e11b921b573e8a', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'monitoring_cadvisor', provider: 'aws', id: 'sgr-05a9ce511ce4cbcb3', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_ingress_rule', name: 'monitoring_nagios', provider: 'aws', id: 'sgr-0106360d5e6b12d34', arn: '', mode: 'managed' },
  { module: 'module.security_groups', type: 'aws_vpc_security_group_egress_rule', name: 'monitoring_all_outbound', provider: 'aws', id: 'sgr-06418433671835a2e', arn: '', mode: 'managed' }
];

const ANSIBLE_PLAYBOOKS: Record<string, string> = {
  'cloud_deploy.yml': `---
- name: Cloud Blue-Green Deploy & Verification
  hosts: localhost
  connection: local
  gather_facts: no
  vars:
    app_dir: /opt/cloud-release-platform
    deploy_env: blue
    app_version: "1.0.0"
  tasks:
    - name: Ensure cloud release directory exists
      file: { path: "{{ app_dir }}", state: directory, mode: '0755' }
    - name: Launch Cloud Blue & Green Application Instances
      command: docker compose up -d --build blue green nginx
      args: { chdir: "{{ app_dir }}" }
    - name: Verify Blue & Green Health
      uri: { url: "http://localhost/health", status_code: 200 }`,
  'site.yml': `---
- name: Master Infrastructure & Blue-Green Orchestration Playbook
  hosts: app_servers
  become: yes
  vars:
    app_dir: /opt/cloud-release-platform
    deploy_env: "{{ deploy_env | default('blue') }}"
    app_version: "{{ app_version | default('1.0.0') }}"
  tasks:
    - name: Ensure target application directories exist
      file: { path: "{{ item }}", state: directory, mode: '0755' }
      loop: ["{{ app_dir }}", "{{ app_dir }}/nginx/conf.d"]
    - name: Template active Nginx routing configuration
      template:
        src: "{{ playbook_dir }}/../roles/nginx/templates/upstream.conf.j2"
        dest: "{{ app_dir }}/nginx/conf.d/upstream-active.conf"
      notify: Reload Nginx`
};

const ANSIBLE_CFG = `[defaults]
inventory = inventories/hosts.ini
roles_path = roles
remote_user = ec2-user
host_key_checking = False
timeout = 30
forks = 5
stdout_callback = yaml

[ssh_connection]
pipelining = True
retries = 3`;

let runtimeInstalled = false;

export function installStaticPagesRuntime(): void {
  if (runtimeInstalled || !isStaticPagesMode() || typeof window === 'undefined') {
    return;
  }
  runtimeInstalled = true;

  let activeTarget: 'blue' | 'green' = 'blue';
  let blueHealthy = true;
  let greenHealthy = true;
  let jenkinsBuilds = [
    { number: 2, result: 'SUCCESS', duration: 15100, timestamp: Date.now() - 1800000 },
    { number: 1, result: 'SUCCESS', duration: 12400, timestamp: Date.now() - 3600000 }
  ];
  let jenkinsConsole = `[Pipeline] Start of Pipeline
[Pipeline] stage (Checkout SCM)
Cloning repository https://github.com/ramlokesh05/forkline.git
[Pipeline] stage (Install & Test)
pytest tests/unit/test_app.py -v -> 17 passed in 0.34s
[Pipeline] stage (Terraform Validate)
terraform fmt -check && terraform validate -> Success! The configuration is valid.
[Pipeline] stage (Traffic Promotion)
Switched active ingress upstream to ${activeTarget.toUpperCase()}
Finished: SUCCESS`;

  const containerStates: Record<string, string> = {
    'app-blue': 'RUNNING',
    'app-green': 'RUNNING',
    'nginx-proxy': 'RUNNING',
    'jenkins-master': 'RUNNING',
    prometheus: 'RUNNING',
    grafana: 'RUNNING',
    'nagios-core': 'RUNNING'
  };

  let projects = [...DEMO_PROJECTS];

  const jsonResp = (data: unknown, status = 200) =>
    Promise.resolve(
      new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json' }
      })
    );

  const originalFetch = window.fetch.bind(window);

  window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
    const parsed = new URL(rawUrl, window.location.origin);
    const path = parsed.pathname;
    const method = (init?.method || 'GET').toUpperCase();
    const body = init?.body && typeof init.body === 'string' ? (() => { try { return JSON.parse(init.body); } catch { return {}; } })() : {};

    // Intercept local chaos endpoints
    if (rawUrl.includes('127.0.0.1:8001/simulate-failure')) { blueHealthy = false; return jsonResp({ status: 'failure_injected' }); }
    if (rawUrl.includes('127.0.0.1:8001/simulate-recovery')) { blueHealthy = true; return jsonResp({ status: 'recovered' }); }
    if (rawUrl.includes('127.0.0.1:8002/simulate-failure')) { greenHealthy = false; return jsonResp({ status: 'failure_injected' }); }
    if (rawUrl.includes('127.0.0.1:8002/simulate-recovery')) { greenHealthy = true; return jsonResp({ status: 'recovered' }); }

    if (!path.startsWith('/api/')) {
      return originalFetch(input, init);
    }

    // Auth API
    if (path === '/api/auth/login') {
      const uname = body.usernameOrEmail || 'admin';
      const userObj = {
        token: 'forkline-github-pages-session',
        userId: uname === 'ramlokesh05' ? 'usr-ramlokesh05' : 'usr-admin',
        username: uname,
        email: uname === 'ramlokesh05' ? 'karrilokesh2006@gmail.com' : 'admin@forkline.dev',
        fullName: uname === 'ramlokesh05' ? 'Ram Lokesh' : 'Forkline Administrator',
        role: uname === 'ramlokesh05' ? 'DEVOPS_ENGINEER' : 'SUPER_ADMIN'
      };
      localStorage.setItem('forkline_pages_user', JSON.stringify(userObj));
      return jsonResp(userObj);
    }

    if (path === '/api/auth/register') {
      const userObj = {
        token: 'forkline-github-pages-session',
        userId: `usr-${Date.now()}`,
        username: body.username || 'developer',
        email: body.email || 'dev@forkline.dev',
        fullName: body.fullName || 'Forkline Developer',
        role: 'DEVOPS_ENGINEER'
      };
      localStorage.setItem('forkline_pages_user', JSON.stringify(userObj));
      return jsonResp(userObj);
    }

    if (path === '/api/auth/me') {
      const saved = localStorage.getItem('forkline_pages_user');
      if (saved) {
        const u = JSON.parse(saved);
        return jsonResp({ id: u.userId, username: u.username, email: u.email, role: u.role });
      }
      return jsonResp({ id: 'usr-admin', username: 'admin', email: 'admin@forkline.dev', role: 'SUPER_ADMIN' });
    }

    // Projects API
    if (path === '/api/projects') {
      if (method === 'POST') {
        const np = {
          id: `proj-${Date.now()}`,
          organizationId: 'default-org',
          name: body.name || 'New Service',
          slug: body.slug || 'new-service',
          description: body.description || 'Managed Forkline DevOps project.',
          visibility: 'public',
          runtimeType: body.runtimeType || 'python',
          entryPoint: body.entryPoint || 'app/app.py',
          gitRepoName: body.slug || 'forkline',
          jenkinsJob: `${body.slug || 'new'}-deployment`,
          prometheusJob: 'blue-app,green-app',
          grafanaUid: 'blue-green-production',
          active: true,
          createdAt: new Date().toISOString()
        };
        projects = [np, ...projects];
        return jsonResp(np, 201);
      }
      return jsonResp(projects);
    }

    // Nagios API
    if (path === '/api/nagios/status' || path === '/api/nagios/recheck') {
      const now = new Date().toISOString();
      const checks = [
        { host: 'nginx-proxy', url: 'http://100.58.212.217/health', status: 'OK', http_code: 200, latency_ms: 1.1, message: 'HTTP 200 OK', last_checked: now },
        { host: 'app-blue', url: 'http://127.0.0.1:8001/health', status: blueHealthy ? 'OK' : 'CRITICAL', http_code: blueHealthy ? 200 : 503, latency_ms: 1.4, message: blueHealthy ? 'HTTP 200 OK' : 'HTTP 503 Service Unavailable', last_checked: now },
        { host: 'app-green', url: 'http://127.0.0.1:8002/health', status: greenHealthy ? 'OK' : 'CRITICAL', http_code: greenHealthy ? 200 : 503, latency_ms: 1.2, message: greenHealthy ? 'HTTP 200 OK' : 'HTTP 503 Service Unavailable', last_checked: now },
        { host: 'forkline-gateway', url: 'http://127.0.0.1:8000/api/gateway/status', status: 'OK', http_code: 200, latency_ms: 0.9, message: 'HTTP 200 OK', last_checked: now },
        { host: 'spring-backend', url: 'http://127.0.0.1:8088/api/health', status: 'OK', http_code: 200, latency_ms: 1.6, message: 'HTTP 200 OK', last_checked: now },
        { host: 'jenkins-ci', url: 'http://127.0.0.1:8085/api/json', status: 'OK', http_code: 200, latency_ms: 2.1, message: 'HTTP 200 OK', last_checked: now },
        { host: 'prometheus', url: 'http://127.0.0.1:9090/metrics', status: 'OK', http_code: 200, latency_ms: 1.3, message: 'HTTP 200 OK', last_checked: now },
        { host: 'grafana-mesh', url: 'http://127.0.0.1:3000/api/health', status: 'OK', http_code: 200, latency_ms: 1.5, message: 'HTTP 200 OK', last_checked: now }
      ];
      const up = checks.filter((c) => c.status === 'OK').length;
      return jsonResp({ timestamp: now, active_target: activeTarget, total_hosts: checks.length, hosts_up: up, hosts_down: checks.length - up, checks });
    }

    // Terraform API
    if (path === '/api/terraform/info') {
      return jsonResp({
        version: '1.17.1',
        cli_path: 'C:\\Terraform\\terraform.exe',
        environments: ['dev', 'prod', 'bootstrap'],
        active_env: 'dev',
        modules: ['vpc', 'security-groups', 'ec2', 'ecr', 'iam'],
        workspace_path: 'terraform/environments/dev'
      });
    }
    if (path === '/api/terraform/outputs') {
      return jsonResp({
        success: true,
        outputs: {
          instance_public_ip: { value: '100.58.212.217' },
          instance_private_ip: { value: '10.0.0.140' },
          instance_id: { value: 'i-0dfc90dc59ba20b95' },
          vpc_id: { value: 'vpc-0656ec21fddfde6ab' },
          ecr_repository_url: { value: '036281891115.dkr.ecr.us-east-1.amazonaws.com/cloud-release-platform' },
          iam_instance_profile_name: { value: 'cloud-release-platform-dev-ec2-profile' },
          ssh_connection_command: { value: 'ssh -i ~/.ssh/terraform-key-pair.pem ec2-user@100.58.212.217' },
          ssm_connection_command: { value: 'aws ssm start-session --target i-0dfc90dc59ba20b95 --region us-east-1' }
        }
      });
    }
    if (path === '/api/terraform/resources') {
      return jsonResp({ success: true, total: TERRAFORM_RESOURCES.length, resources: TERRAFORM_RESOURCES });
    }
    if (path === '/api/terraform/validate') {
      return jsonResp({ valid: true, format_version: '1.0', error_count: 0, warning_count: 0 });
    }
    if (path === '/api/terraform/plan') {
      return jsonResp({
        success: true,
        env: 'dev',
        stdout: `Initializing modules & AWS provider (hashicorp/aws v5.100.0)...
Refreshing state for 40 managed AWS resources in us-east-1 (Account: 036281891115)...
  - module.vpc.aws_vpc.main [vpc-0656ec21fddfde6ab]
  - module.ecr.aws_ecr_repository.main [cloud-release-platform]
  - module.ec2_app.aws_instance.main [i-0dfc90dc59ba20b95 @ 100.58.212.217]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.`
      });
    }

    // Ansible API
    if (path === '/api/ansible/playbooks') {
      return jsonResp([
        { id: 'cloud_deploy.yml', filename: 'cloud_deploy.yml', name: 'Cloud Blue-Green Deploy & Verification', path: 'ansible/playbooks/cloud_deploy.yml', size: 1337 },
        { id: 'site.yml', filename: 'site.yml', name: 'Master Infrastructure & Blue-Green Orchestration Playbook', path: 'ansible/playbooks/site.yml', size: 1120 }
      ]);
    }
    if (path === '/api/ansible/playbook_content') {
      const fn = parsed.searchParams.get('playbook') || 'cloud_deploy.yml';
      return jsonResp({ filename: fn, content: ANSIBLE_PLAYBOOKS[fn] || ANSIBLE_PLAYBOOKS['cloud_deploy.yml'] });
    }
    if (path === '/api/ansible/config') {
      return jsonResp({ path: 'ansible/ansible.cfg', content: ANSIBLE_CFG });
    }
    if (path === '/api/ansible/inventory') {
      return jsonResp({ local_mesh: { hosts: ['app-blue', 'app-green', 'nginx-ingress'] } });
    }
    if (path === '/api/ansible/ping') {
      return jsonResp([
        { host: 'app-blue', group: 'app_servers', ip: '127.0.0.1:8001', ping: 'pong', status: 'SUCCESS', latency_ms: 1.4, code: 200 },
        { host: 'app-green', group: 'app_servers', ip: '127.0.0.1:8002', ping: 'pong', status: 'SUCCESS', latency_ms: 1.2, code: 200 },
        { host: 'nginx-ingress', group: 'ingress_lb', ip: '127.0.0.1:80', ping: 'pong', status: 'SUCCESS', latency_ms: 1.1, code: 200 },
        { host: 'prometheus', group: 'monitoring', ip: '127.0.0.1:9090', ping: 'pong', status: 'SUCCESS', latency_ms: 1.3, code: 200 },
        { host: 'grafana', group: 'monitoring', ip: '127.0.0.1:3000', ping: 'pong', status: 'SUCCESS', latency_ms: 1.6, code: 200 },
        { host: 'cloud-ec2-node', group: 'cloud_ec2', ip: '100.58.212.217', ping: 'pong', status: 'CONFIGURED', latency_ms: 38.4, note: 'AWS us-east-1 EC2' }
      ]);
    }
    if (path === '/api/ansible/run') {
      const pb = body.playbook || 'cloud_deploy.yml';
      const ev = body.extra_vars || {};
      const nextEnv: 'blue' | 'green' = ev.deploy_env === 'blue' ? 'blue' : 'green';
      const ver = ev.app_version || (nextEnv === 'green' ? '2.0.0' : '1.0.0');
      activeTarget = nextEnv;
      return jsonResp({
        success: true,
        playbook: pb,
        log: `ANSIBLE EXECUTION ENGINE v2.16.4 — Completed cleanly
Playbook: ansible/playbooks/${pb}
Extra Vars: deploy_env=${nextEnv}, app_version=${ver}

TASK [Template active Nginx routing configuration] ***
changed: [localhost] => (upstream set to ${nextEnv.toUpperCase()})
TASK [Verify Cluster Health] ***
ok: [app-${nextEnv}] => {"environment":"${nextEnv}","status":"healthy","version":"${ver}"}
RUNNING HANDLER [Reload Nginx Configuration] ***
changed: [localhost] => (Nginx upstream reload succeeded)

PLAY RECAP ****************************************************************************
localhost : ok=6 changed=3 unreachable=0 failed=0 skipped=0`
      });
    }

    // Jenkins API
    if (path === '/api/jenkins/status') {
      return jsonResp({
        online: true,
        job: parsed.searchParams.get('job') || 'blue-green-deployment',
        data: { name: parsed.searchParams.get('job') || 'blue-green-deployment', color: 'blue', builds: jenkinsBuilds }
      });
    }
    if (path === '/api/jenkins/console') {
      return jsonResp({ success: true, log: jenkinsConsole });
    }
    if (path === '/api/jenkins/build') {
      const nextNum = (jenkinsBuilds[0]?.number || 2) + 1;
      jenkinsBuilds = [{ number: nextNum, result: 'SUCCESS', duration: 14500, timestamp: Date.now() }, ...jenkinsBuilds];
      jenkinsConsole = `Started by ramlokesh05 — Build #${nextNum}
[Pipeline] stage (Checkout SCM) -> forkline v1.1
[Pipeline] stage (Unit Tests) -> 17 passed [100%]
[Pipeline] stage (Docker Build) -> cloud-release-platform:v${nextNum}.0
[Pipeline] stage (Zero-Downtime Cutover) -> Ingress ACTIVE on ${activeTarget.toUpperCase()}
Finished: SUCCESS`;
      return jsonResp({ success: true, number: nextNum }, 201);
    }

    // Docker API
    if (path === '/api/docker/containers') {
      const defs = [
        { id: 'c-app-blue', name: 'app-blue', service: 'blue', image: 'cloud-release-platform:1.0.0', role: 'Production Cluster (v1.0.0)', port: '8001:8000', cpu_usage: '0.4%', mem_usage: '42 MB / 512 MB', dockerfile: 'docker/Dockerfile.blue' },
        { id: 'c-app-green', name: 'app-green', service: 'green', image: 'cloud-release-platform:2.0.0', role: 'Candidate Cluster (v2.0.0)', port: '8002:8000', cpu_usage: '0.3%', mem_usage: '39 MB / 512 MB', dockerfile: 'docker/Dockerfile.green' },
        { id: 'c-nginx-proxy', name: 'nginx-proxy', service: 'nginx', image: 'nginx:alpine', role: 'Zero-Downtime Ingress Load Balancer', port: '80:80', cpu_usage: '0.2%', mem_usage: '18 MB / 256 MB', dockerfile: 'nginx/nginx.conf' },
        { id: 'c-jenkins-master', name: 'jenkins-master', service: 'jenkins', image: 'jenkins/jenkins:lts', role: 'CI/CD Declarative Pipeline Server', port: '8085:8080', cpu_usage: '1.1%', mem_usage: '310 MB / 1024 MB', dockerfile: 'Jenkinsfile' },
        { id: 'c-prometheus', name: 'prometheus', service: 'prometheus', image: 'prom/prometheus:latest', role: 'Time-Series Metrics Scraper', port: '9090:9090', cpu_usage: '0.5%', mem_usage: '74 MB / 512 MB', dockerfile: 'prometheus/prometheus.yml' },
        { id: 'c-grafana', name: 'grafana', service: 'grafana', image: 'grafana/grafana:latest', role: 'Observability Dashboard Mesh', port: '3000:3000', cpu_usage: '0.6%', mem_usage: '88 MB / 512 MB', dockerfile: 'grafana/dashboards/blue-green-production.json' },
        { id: 'c-nagios-core', name: 'nagios-core', service: 'nagios', image: 'jasonrivers/nagios:latest', role: 'Synthetic Availability Monitor', port: '8089:80', cpu_usage: '0.2%', mem_usage: '44 MB / 256 MB', dockerfile: 'nagios/config/nagios.cfg' }
      ];
      return jsonResp(
        defs.map((d) => {
          const st = containerStates[d.name] || 'RUNNING';
          return { ...d, status: st, state: st === 'RUNNING' ? 'Up (Active)' : 'Stopped', health: st === 'RUNNING' ? 'HEALTHY' : 'STANDBY', latency_ms: 1.4 };
        })
      );
    }
    if (path === '/api/docker/logs') {
      const c = parsed.searchParams.get('container') || 'app-blue';
      return jsonResp({ container: c, logs: `[INFO] ${c} active on container mesh\n[PROBE] GET /health HTTP/1.1 200 OK\n[METRICS] Exporting Prometheus telemetry cleanly` });
    }
    if (path === '/api/docker/files') {
      return jsonResp({
        'docker-compose.yml': `services:\n  blue:\n    container_name: app-blue\n    ports: ["8001:8000"]\n  green:\n    container_name: app-green\n    ports: ["8002:8000"]\n  nginx:\n    container_name: nginx-proxy\n    ports: ["80:80"]\n  prometheus:\n    ports: ["9090:9090"]\n  grafana:\n    ports: ["3000:3000"]`,
        'docker/Dockerfile': `FROM python:3.11-slim AS production\nWORKDIR /app\nCOPY app/ ./app/\nEXPOSE 8000\nCMD ["gunicorn", "--bind", "0.0.0.0:8000", "app.wsgi:app"]`
      });
    }
    if (path === '/api/docker/start' || path === '/api/docker/restart') {
      if (body.container) containerStates[body.container] = 'RUNNING';
      return jsonResp({ success: true, message: `Container ${body.container} is RUNNING.` });
    }
    if (path === '/api/docker/stop') {
      if (body.container) containerStates[body.container] = 'STOPPED';
      return jsonResp({ success: true, message: `Container ${body.container} stopped cleanly.` });
    }
    if (path === '/api/docker/build') {
      return jsonResp({ success: true, log: `Successfully built cloud-release-platform:2.0.0 from ${body.dockerfile || 'docker/Dockerfile'}` });
    }

    // Prometheus API
    if (path === '/api/prometheus/targets') {
      return jsonResp({
        status: 'success',
        data: {
          activeTargets: [
            { discoveredLabels: { job: 'blue-app', __address__: '127.0.0.1:8001' }, health: blueHealthy ? 'up' : 'down' },
            { discoveredLabels: { job: 'green-app', __address__: '127.0.0.1:8002' }, health: greenHealthy ? 'up' : 'down' },
            { discoveredLabels: { job: 'nginx-ingress', __address__: '100.58.212.217:80' }, health: 'up' },
            { discoveredLabels: { job: 'gateway', __address__: '127.0.0.1:8000' }, health: 'up' },
            { discoveredLabels: { job: 'jenkins', __address__: '127.0.0.1:8085' }, health: 'up' },
            { discoveredLabels: { job: 'nagios-core', __address__: '100.58.212.217:8089' }, health: 'up' }
          ]
        }
      });
    }
    if (path === '/api/prometheus/query') {
      const q = parsed.searchParams.get('query') || 'up';
      const ts = Math.floor(Date.now() / 1000);
      return jsonResp({
        status: 'success',
        data: {
          resultType: 'vector',
          result: [
            { metric: { __name__: q, job: 'blue-app', instance: '127.0.0.1:8001' }, value: [ts, blueHealthy ? '1' : '0'] },
            { metric: { __name__: q, job: 'green-app', instance: '127.0.0.1:8002' }, value: [ts, greenHealthy ? '1' : '0'] },
            { metric: { __name__: q, job: 'nginx-ingress', instance: '100.58.212.217:80' }, value: [ts, '1'] }
          ]
        }
      });
    }

    // Gateway & AI Pilot API
    if (path === '/api/gateway/status') {
      return jsonResp({
        repo: 'blue-and-green',
        active_target: activeTarget,
        ingress_port: 80,
        blue_port: 8001,
        green_port: 8002,
        blue: { status: blueHealthy ? 'healthy' : 'unhealthy', version: '1.0.0', port: 8001 },
        green: { status: greenHealthy ? 'healthy' : 'unhealthy', version: '2.0.0', port: 8002 }
      });
    }
    if (path === '/api/gateway/switch') {
      activeTarget = body.target === 'green' ? 'green' : 'blue';
      return jsonResp({ success: true, active_target: activeTarget });
    }
    if (path === '/api/ai/heal') {
      const activeOk = activeTarget === 'blue' ? blueHealthy : greenHealthy;
      if (!activeOk) {
        const next: 'blue' | 'green' = activeTarget === 'blue' ? 'green' : 'blue';
        activeTarget = next;
        return jsonResp({ action_taken: 'AUTONOMOUS_ROLLBACK_EXECUTED', to_cluster: next });
      }
      return jsonResp({ action_taken: 'NO_ACTION_REQUIRED', active_cluster: activeTarget });
    }
    if (path === '/api/ai/chat') {
      const q = (body.query || '').toLowerCase();
      if (q.includes('switch') || q.includes('promote')) {
        activeTarget = activeTarget === 'blue' ? 'green' : 'blue';
        return jsonResp({ reply: `Safety checks passed. Promoted live traffic to ${activeTarget.toUpperCase()} cluster.` });
      }
      if (q.includes('simulate') || q.includes('chaos')) {
        const next: 'blue' | 'green' = activeTarget === 'blue' ? 'green' : 'blue';
        activeTarget = next;
        return jsonResp({ reply: `Simulated fault handled: auto-healed traffic cleanly to ${next.toUpperCase()}.` });
      }
      if (q.includes('rollback')) {
        activeTarget = activeTarget === 'blue' ? 'green' : 'blue';
        return jsonResp({ reply: `Emergency rollback executed -> routed back to ${activeTarget.toUpperCase()}.` });
      }
      return jsonResp({
        reply: `Forkline Pilot active. Current ingress: ${activeTarget.toUpperCase()} | EC2: 100.58.212.217 | Nagios: 8/8 UP | Terraform: 40 AWS resources synced.`
      });
    }

    return jsonResp({ ok: true });
  };
}
